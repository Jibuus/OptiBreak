// SPDX-License-Identifier: GPL-3.0-or-later
// ============================================================================
// Imports and constants
// ============================================================================
const {GObject, St, GLib, Gio, Gst} = imports.gi;

const ExtensionUtils = imports.misc.extensionUtils;
const Main = imports.ui.main;
const PanelMenu = imports.ui.panelMenu;
const PopupMenu = imports.ui.popupMenu;
const QuickSettings = imports.ui.quickSettings;
const Me = ExtensionUtils.getCurrentExtension();

// Countdown and reminder durations, and icon switching interval
const PAUSE_SECONDS = 20 * 60;
const ALERT_SECONDS = 20;
const BLINK_MS = 500;

// ============================================================================
// Top bar indicator
// ============================================================================
const EyeIndicator = GObject.registerClass(
class EyeIndicator extends PanelMenu.Button {
    // Initialize the indicator with its normal icon
    _init() {
        super._init(0.0, 'OptiBreak');

        this.icon = new St.Icon({
            style_class: 'system-status-icon',
            icon_size: 20,
        });

        this.add_child(this.icon);
        this.setAlert(false);
    }

    // Select the normal or red icon according to the requested state
    setAlert(red) {
        const file = Gio.File.new_for_path(
            Me.path + '/icons/' +
            (red ? 'oeil-r.svg' : 'oeil-b.svg')
        );

        this.icon.gicon = new Gio.FileIcon({file});
    }
});

// ============================================================================
// Switch menu item that keeps the submenu open
// ============================================================================
const PersistentSwitchMenuItem = GObject.registerClass(
class PersistentSwitchMenuItem extends PopupMenu.PopupSwitchMenuItem {
    // Toggle the switch without emitting the menu activation signal
    activate(_event) {
        this.toggle();
    }
});

// ============================================================================
// Main extension class
// ============================================================================
class Extension {
    // ========================================================================
    // Initialization and settings management
    // ========================================================================
    // Initialize the extension's attributes and load settings
    constructor(uuid) {
        this._uuid = uuid;

        // User interface components
        this._indicator = null;
        this._quickIndicator = null;
        this._quickToggle = null;

        // Timer and countdown state
        this._tickId = 0;
        this._blinkId = 0;
        this._alertSteps = 0;
        this._remaining = PAUSE_SECONDS;
        // Set of active audio players
        this._players = new Set();

        // Default settings
        this._active = true;
        this._sound = true;
        this._avoidFullscreen = true;

        // Location of the user configuration file
        this._configDir = GLib.build_filenamev([
            GLib.get_user_config_dir(),
            'optibreak'
        ]);

        this._configPath = GLib.build_filenamev([
            this._configDir,
            'settings.ini'
        ]);

        this._loadSettings();
    }

    // Load saved settings
    _loadSettings() {
        const file = new GLib.KeyFile();

        try {
            file.load_from_file(
                this._configPath,
                GLib.KeyFileFlags.NONE
            );

            this._active =
                file.get_boolean('Settings', 'active');

            this._sound =
                file.get_boolean('Settings', 'sound');

            this._avoidFullscreen =
                file.get_boolean('Settings', 'fullscreen');

        } catch (e) {
            // On error, retain any values that have not yet been overwritten
        }
    }

    // Save settings to the configuration file
    _saveSettings() {
        try {
            const file = new GLib.KeyFile();

            file.set_boolean(
                'Settings', 'active', this._active
            );
            file.set_boolean(
                'Settings', 'sound', this._sound
            );
            file.set_boolean(
                'Settings', 'fullscreen',
                this._avoidFullscreen
            );

            // Create the configuration directory with restrictive permissions
            GLib.mkdir_with_parents(
                this._configDir, 0o700
            );

            file.save_to_file(this._configPath);

        } catch (e) {
            logError(e, 'OptiBreak : sauvegarde impossible');
        }
    }

    // ========================================================================
    // Fullscreen detection
    // ========================================================================
    // Determine whether fullscreen mode requires reminders to be suspended
    _fullscreen() {
        // Ignore fullscreen mode when automatic suspension is disabled
        if (!this._avoidFullscreen)
            return false;

        try {
            // Check whether at least one monitor displays a fullscreen application
            for (let i = 0;
                 i < global.display.get_n_monitors();
                 i++) {

                if (global.display.get_monitor_in_fullscreen(i))
                    return true;
            }
        } catch (e) {
            // Use the focused window as a fallback
            // if per-monitor detection fails
            const win = global.display.get_focus_window();
            return !!(win && win.is_fullscreen());
        }

        return false;
    }

    // ========================================================================
    // Enabling and disabling reminders
    // ========================================================================
    // Enable or disable reminders
    _setActive(active) {
        this._active = active;

        if (active) {
            if (!this._indicator) {
                this._indicator = new EyeIndicator();

                Main.panel.addToStatusArea(
                    this._uuid,
                    this._indicator
                );
            }

            // Reset the countdown when reminders are enabled
            this._remaining = PAUSE_SECONDS;

        } else {
            this._stopAlert();
            this._stopSounds();

            // Remove the indicator from the top bar
            if (this._indicator) {
                this._indicator.destroy();
                this._indicator = null;
            }
        }

        this._updateCountdown();
    }

    // ========================================================================
    // Countdown management
    // ========================================================================
    // Update the submenu text according to the reminder state
    _updateCountdown() {
        if (!this._remainingItem)
            return;

        if (!this._active) {
            this._remainingItem.label.text =
                'Prochaine pause : désactivée';

        } else if (this._fullscreen()) {
            this._remainingItem.label.text =
                'Rappels suspendus (plein écran)';

        } else if (this._blinkId) {
            this._remainingItem.label.text =
                'Pause des yeux en cours';

        } else {
            const minutes = Math.floor(
                this._remaining / 60
            );

            const seconds = String(
                this._remaining % 60
            ).padStart(2, '0');

            this._remainingItem.label.text =
                `Prochaine pause : ${minutes} min ${seconds} s`;
        }
    }

    // Manage the countdown on each main timer callback
    _tick() {
        // Do not decrement the countdown when reminders are disabled
        if (!this._active) {
            this._updateCountdown();
            return;
        }

        // Suspend the countdown in fullscreen mode
        if (this._fullscreen()) {
            // Cancel any ongoing reminder and reset the countdown
            if (this._blinkId) {
                this._stopAlert();
                this._stopSounds();
                this._remaining = PAUSE_SECONDS;
            }

            this._updateCountdown();
            return;
        }

        // Decrement the countdown only when no reminder is in progress
        if (!this._blinkId) {
            this._remaining = Math.max(
                0, this._remaining - 1
            );

            if (this._remaining === 0)
                this._startAlert();
        }

        this._updateCountdown();
    }

    // ========================================================================
    // Visual reminder management
    // ========================================================================
    // Trigger the visual reminder and its associated sound cues
    _startAlert() {
        // Check that reminders are enabled, that the indicator exists
        // and that no reminder is already in progress
        if (!this._active ||
            !this._indicator ||
            this._blinkId)
            return;

        this._alertSteps = 0;
        this._playSound();

        // Alternate between the normal and red icons at regular intervals
        this._blinkId = GLib.timeout_add(
            GLib.PRIORITY_DEFAULT,
            BLINK_MS,
            () => {
                this._alertSteps++;

                if (this._indicator) {
                    this._indicator.setAlert(
                        this._alertSteps % 2 === 1
                    );
                }

                // End the reminder when the expected number of icon switches is reached
                if (this._alertSteps >=
                    ALERT_SECONDS * 1000 / BLINK_MS) {

                    this._blinkId = 0;

                    if (this._indicator)
                        this._indicator.setAlert(false);

                    // Request the end sound cue and reset the countdown
                    this._playSound();
                    this._remaining = PAUSE_SECONDS;

                    return GLib.SOURCE_REMOVE;
                }

                return GLib.SOURCE_CONTINUE;
            }
        );
    }

    // Interrupt the visual reminder and restore the normal icon
    _stopAlert() {
        if (this._blinkId) {
            GLib.Source.remove(this._blinkId);
            this._blinkId = 0;
        }

        if (this._indicator)
            this._indicator.setAlert(false);
    }

    // ========================================================================
    // Sound cue management
    // ========================================================================
    // Play the sound cue when playback conditions are met
    _playSound() {
        if (!this._sound ||
            !this._active ||
            this._fullscreen())
            return;

        const player = Gst.ElementFactory.make(
            'playbin', null
        );

        if (!player)
            return;

        player.uri = Gio.File.new_for_path(
            Me.path + '/audio/ding.mp3'
        ).get_uri();

        // Monitor GStreamer bus messages
        const bus = player.get_bus();
        bus.add_signal_watch();

        // Stop the player at the end of playback or on error
        const signalId = bus.connect(
            'message',
            (_bus, message) => {
                if (
                    message.type === Gst.MessageType.EOS ||
                    message.type === Gst.MessageType.ERROR
                ) {
                    this._stopPlayer(player);
                }
            }
        );

        // Track the player and the information needed for cleanup
        this._players.add({
            player, bus, signalId
        });

        if (
            player.set_state(Gst.State.PLAYING) ===
            Gst.StateChangeReturn.FAILURE
        ) {
            this._stopPlayer(player);
        }
    }

    // Stop an audio player and release its associated resources
    _stopPlayer(player) {
        for (const info of this._players) {
            if (info.player === player) {
                info.bus.disconnect(info.signalId);
                info.bus.remove_signal_watch();

                info.player.set_state(Gst.State.NULL);
                this._players.delete(info);
                break;
            }
        }
    }

    // Stop all ongoing audio playback
    _stopSounds() {
        // Iterate over a copy of the set because each stop modifies the set
        for (const info of Array.from(this._players))
            this._stopPlayer(info.player);
    }

    // ========================================================================
    // Extension activation and GNOME Shell integration
    // ========================================================================
    // Initialize resources and integrate OptiBreak into Quick Settings
    enable() {
        Gst.init(null);

        this._quickIndicator =
            new QuickSettings.SystemIndicator();

        const eye = new Gio.FileIcon({
            file: Gio.File.new_for_path(
                Me.path + '/icons/oeil-b.svg'
            )
        });

        // Create the main toggle and its submenu
        this._quickToggle =
            new QuickSettings.QuickMenuToggle({
                gicon: eye,
                toggleMode: true
            });

        // Use the label property for GNOME Shell 43
        this._quickToggle.label = 'OptiBreak';
        this._quickToggle.menuEnabled = true;
        this._quickToggle.checked = this._active;

        // Configure the submenu header
        this._quickToggle.menu.setHeader(
            'applications-graphics-symbolic',
            'OptiBreak',
            'Rappels pour reposer les yeux'
        );

        // Replace the header icon with the OptiBreak icon via an internal property
        this._quickToggle.menu._headerIcon.gicon =
            new Gio.FileIcon({
                file: Gio.File.new_for_path(
                    Me.path + '/icons/oeil-b.svg'
                )
            });

        // Add the sound cue setting
        this._soundItem =
            new PersistentSwitchMenuItem(
                'Son des rappels',
                this._sound
        );

        this._quickToggle.menu.addMenuItem(
            this._soundItem
        );

        this._soundItem.connect(
            'toggled',
            (_item, state) => {
                this._sound = state;

                if (!state)
                    this._stopSounds();

                this._saveSettings();
            }
        );

        // Add the automatic fullscreen suspension setting
        this._fullscreenItem =
            new PersistentSwitchMenuItem(
                'Pause automatique en plein écran',
                this._avoidFullscreen
        );

        this._quickToggle.menu.addMenuItem(
            this._fullscreenItem
        );

        this._fullscreenItem.connect(
            'toggled',
            (_item, state) => {
                this._avoidFullscreen = state;
                this._saveSettings();
                this._updateCountdown();
            }
        );

        // Add a separator and the countdown display
        this._quickToggle.menu.addMenuItem(
            new PopupMenu.PopupSeparatorMenuItem()
        );

        // Create a non-interactive informational menu item
        this._remainingItem =
            new PopupMenu.PopupMenuItem('', {
                reactive: false,
                can_focus: false
            });

        this._quickToggle.menu.addMenuItem(
            this._remainingItem
        );

        this._quickIndicator.quickSettingsItems.push(
            this._quickToggle
        );

        // Integrate the indicator into GNOME Shell Quick Settings
        const qs = Main.panel.statusArea.quickSettings;

        if (typeof qs.addExternalIndicator === 'function') {
            qs.addExternalIndicator(this._quickIndicator);

        } else {
            // Use the fallback mechanism if addExternalIndicator is unavailable
            qs._indicators.add_child(
                this._quickIndicator
            );

            qs._addItems(
                this._quickIndicator.quickSettingsItems
            );
        }

        // Handle changes to the main toggle state
        this._toggleId = this._quickToggle.connect(
            'notify::checked',
            () => {
                this._setActive(
                    this._quickToggle.checked
                );

                this._saveSettings();
            }
        );

        // Apply the saved activation state
        this._setActive(this._active);

        // Start the main timer at nominal one-second intervals
        this._tickId = GLib.timeout_add_seconds(
            GLib.PRIORITY_DEFAULT,
            1,
            () => {
                this._tick();
                return GLib.SOURCE_CONTINUE;
            }
        );
    }

    // ========================================================================
    // Extension deactivation and resource cleanup
    // ========================================================================
    // Stop the extension and release its resources
    disable() {
        // Stop the main timer
        if (this._tickId) {
            GLib.Source.remove(this._tickId);
            this._tickId = 0;
        }

        // Disconnect the main toggle signal
        if (this._quickToggle && this._toggleId)
            this._quickToggle.disconnect(this._toggleId);

        this._toggleId = 0;

        // Interrupt the visual reminder and stop ongoing audio playback
        this._stopAlert();
        this._stopSounds();

        if (this._indicator) {
            this._indicator.destroy();
            this._indicator = null;
        }

        this._remainingItem = null;

        // Destroy the components integrated into Quick Settings
        if (this._quickToggle) {
            this._quickToggle.destroy();
            this._quickToggle = null;
        }

        if (this._quickIndicator) {
            this._quickIndicator.destroy();
            this._quickIndicator = null;
        }

        this._soundItem = null;
        this._fullscreenItem = null;
    }
}

// ============================================================================
// Extension entry point
// ============================================================================
// Create the extension instance from its metadata
function init(meta) {
    return new Extension(meta.uuid);
}

