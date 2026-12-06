// SPDX-License-Identifier: GPL-3.0-or-later
// ============================================================================
// Imports and constants
// ============================================================================
const {GObject, St, GLib, Gio} = imports.gi;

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
const US_PER_SECOND = 1000000;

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
        this._toggleId = 0;
        this._fullscreenId = 0;
        this._remainingUs = PAUSE_SECONDS * US_PER_SECOND;
        this._deadline = null;
        this._alertStart = null;

        // Audio is initialized only when a sound cue is requested
        this._gst = null;
        this._gstUnavailable = false;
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
        } catch (e) {
            // A missing or unreadable file leaves the defaults unchanged
            return;
        }

        // Read each setting independently so that a missing or invalid
        // value cannot prevent other valid preferences from being loaded
        for (const [key, property] of [
            ['active', '_active'],
            ['sound', '_sound'],
            ['fullscreen', '_avoidFullscreen'],
        ]) {
            try {
                this[property] = file.get_boolean('Settings', key);
            } catch (e) {
                // Retain the default value for this setting
            }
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
            this._resetCountdown();

        } else {
            this._deadline = null;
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
            const remaining = Math.ceil(
                this._remainingUs / US_PER_SECOND
            );
            const minutes = Math.floor(remaining / 60);
            const seconds = String(remaining % 60).padStart(2, '0');

            this._remainingItem.label.text =
                `Prochaine pause : ${minutes} min ${seconds} s`;
        }
    }

    // Reset the countdown and start measuring time unless suspended
    _resetCountdown(now = GLib.get_monotonic_time()) {
        this._remainingUs = PAUSE_SECONDS * US_PER_SECOND;
        this._deadline = this._active && !this._fullscreen()
            ? now + this._remainingUs : null;
    }

    // Suspend the countdown or cancel an ongoing reminder
    _suspendCountdown(now) {
        if (this._blinkId) {
            this._stopAlert();
            this._stopSounds();
            this._remainingUs = PAUSE_SECONDS * US_PER_SECOND;
        } else if (this._deadline !== null) {
            this._remainingUs = Math.max(0, this._deadline - now);
        }

        this._deadline = null;
    }

    // Measure elapsed time instead of counting timer callbacks
    _tick() {
        if (!this._active) {
            this._updateCountdown();
            return;
        }

        const now = GLib.get_monotonic_time();

        if (this._fullscreen()) {
            this._suspendCountdown(now);
        } else if (!this._blinkId) {
            // Recreate the deadline from the saved duration after suspension
            if (this._deadline === null)
                this._deadline = now + this._remainingUs;

            this._remainingUs = Math.max(0, this._deadline - now);

            if (this._remainingUs === 0)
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

        this._deadline = null;
        this._alertStart = GLib.get_monotonic_time();

        // Alternate icons according to elapsed time, not callback count
        this._blinkId = GLib.timeout_add(
            GLib.PRIORITY_DEFAULT,
            BLINK_MS,
            () => {
                const now = GLib.get_monotonic_time();

                // Also check fullscreen here to avoid an end cue on cancellation
                if (this._fullscreen()) {
                    this._blinkId = 0;
                    this._stopAlert();
                    this._stopSounds();
                    this._remainingUs = PAUSE_SECONDS * US_PER_SECOND;
                    this._deadline = null;
                    this._updateCountdown();
                    return GLib.SOURCE_REMOVE;
                }

                const elapsed = now - this._alertStart;

                if (elapsed >= ALERT_SECONDS * US_PER_SECOND) {
                    // The running source removes itself on return
                    this._blinkId = 0;
                    this._stopAlert();
                    this._resetCountdown(now);
                    this._playSound();
                    this._updateCountdown();
                    return GLib.SOURCE_REMOVE;
                }

                if (this._indicator) {
                    this._indicator.setAlert(
                        Math.floor(elapsed / (BLINK_MS * 1000)) % 2 === 1
                    );
                }

                return GLib.SOURCE_CONTINUE;
            }
        );

        this._playSound();
    }

    // Interrupt the visual reminder and restore the normal icon
    _stopAlert() {
        if (this._blinkId) {
            GLib.Source.remove(this._blinkId);
            this._blinkId = 0;
        }

        this._alertStart = null;

        if (this._indicator)
            this._indicator.setAlert(false);
    }

    // ========================================================================
    // Sound cue management
    // ========================================================================
    // Load GStreamer lazily and keep visual reminders available without it
    _getGst() {
        if (this._gstUnavailable)
            return null;

        if (!this._gst) {
            try {
                const Gst = imports.gi.Gst;
                Gst.init(null);
                this._gst = Gst;
            } catch (e) {
                this._gstUnavailable = true;
                logError(e, 'OptiBreak : audio indisponible');
            }
        }

        return this._gst;
    }

    // Play the sound cue when playback conditions are met
    _playSound() {
        let info = null;

        try {
            if (!this._sound || !this._active || this._fullscreen())
                return;

            const Gst = this._getGst();
            if (!Gst)
                return;

            const player = Gst.ElementFactory.make('playbin', null);
            if (!player) {
                log('OptiBreak : lecteur audio indisponible');
                return;
            }

            // Track resources as soon as they are acquired, including
            // partially initialized players, so errors cannot bypass cleanup
            info = {player, Gst, bus: null, watching: false, signalId: 0};
            this._players.add(info);

            player.uri = Gio.File.new_for_path(
                Me.path + '/audio/ding.mp3'
            ).get_uri();

            info.bus = player.get_bus();
            info.bus.add_signal_watch();
            info.watching = true;
            info.signalId = info.bus.connect('message', (_bus, message) => {
                if (message.type === Gst.MessageType.ERROR) {
                    try {
                        const [error] = message.parse_error();
                        logError(error, 'OptiBreak : erreur de lecture audio');
                    } catch (e) {
                        logError(e, 'OptiBreak : erreur audio');
                    } finally {
                        this._stopPlayer(player);
                    }
                } else if (message.type === Gst.MessageType.EOS) {
                    this._stopPlayer(player);
                }
            });

            if (player.set_state(Gst.State.PLAYING) === Gst.StateChangeReturn.FAILURE) {
                log('OptiBreak : démarrage de la lecture audio impossible');
                this._stopPlayer(player);
            }
        } catch (e) {
            if (info)
                this._stopPlayer(info.player);
            logError(e, 'OptiBreak : lecture audio impossible');
        }
    }

    // Attempt each cleanup step independently, even if another step fails
    _cleanup(action) {
        try {
            action();
        } catch (e) {
            logError(e, 'OptiBreak : libération de ressource impossible');
        }
    }

    // Stop an audio player and release its associated resources
    _stopPlayer(player) {
        for (const info of this._players) {
            if (info.player !== player)
                continue;

            this._players.delete(info);
            if (info.signalId)
                this._cleanup(() => info.bus.disconnect(info.signalId));
            if (info.watching)
                this._cleanup(() => info.bus.remove_signal_watch());
            this._cleanup(() => {
                if (player.set_state(info.Gst.State.NULL) === info.Gst.StateChangeReturn.FAILURE)
                    log('OptiBreak : arrêt du lecteur audio impossible');
            });
            break;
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
        try {
            this._enable();
        } catch (e) {
            // Roll back resources acquired before the activation failed
            this.disable();
            throw e;
        }
    }

    _enable() {
        this._gstUnavailable = false;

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
                this._tick();
                this._saveSettings();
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

        // Track fullscreen transitions so suspended time is not counted.
        // The periodic checks remain as a fallback if the signal is unavailable.
        try {
            this._fullscreenId = global.display.connect(
                'in-fullscreen-changed', () => this._tick()
            );
        } catch (e) {
            logError(e, 'OptiBreak : surveillance plein écran indisponible');
        }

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
        // Stop the main timer and disconnect external signals first
        if (this._tickId) {
            const id = this._tickId;
            this._tickId = 0;
            this._cleanup(() => GLib.Source.remove(id));
        }

        if (this._fullscreenId) {
            const id = this._fullscreenId;
            this._fullscreenId = 0;
            this._cleanup(() => global.display.disconnect(id));
        }

        if (this._quickToggle && this._toggleId)
            this._cleanup(() => this._quickToggle.disconnect(this._toggleId));
        this._toggleId = 0;

        // Interrupt the reminder and stop all audio, even on partial activation
        this._cleanup(() => this._stopAlert());
        this._blinkId = 0;
        this._alertStart = null;
        this._deadline = null;
        this._cleanup(() => this._stopSounds());
        this._gst = null;
        this._gstUnavailable = false;

        if (this._indicator) {
            this._cleanup(() => this._indicator.destroy());
            this._indicator = null;
        }

        this._remainingItem = null;

        if (this._quickToggle) {
            this._cleanup(() => this._quickToggle.destroy());
            this._quickToggle = null;
        }

        if (this._quickIndicator) {
            this._cleanup(() => this._quickIndicator.destroy());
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

