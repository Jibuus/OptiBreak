# OptiBreak

**English** | [Français](README-fr.md)

OptiBreak is a **GNOME Shell** extension that provides visual and optional audio reminders to help users follow the 20-20-20 rule while using a computer.

## The 20-20-20 rule

The 20-20-20 rule consists of looking at an object at least 20 feet (approximately 6 metres) away for 20 seconds every 20 minutes.

Prolonged screen use may be associated with symptoms of digital eye strain, including eye fatigue, dry eyes, blurred vision and headaches.

The rule aims to provide regular breaks from the focusing effort associated with near vision.

## Scientific reference

A study by **Talens-Estarelles et al. (2023)**, published in *Contact Lens & Anterior Eye*, evaluated the effects of the 20-20-20 rule on digital eye strain and dry eye.

The researchers observed a reduction in symptoms reported by participants after two weeks of following this rule with the help of automated reminders.

[Read the scientific study on PubMed](https://pubmed.ncbi.nlm.nih.gov/35963776/)

## Features

- **Visual reminders:** after a 20-minute countdown, the OptiBreak icon in the top bar alternates between its normal and red appearance for 20 seconds, at 500-millisecond intervals.
- **Audio reminders:** a sound is played at the beginning and end of each visual reminder when this option is enabled.
- **Enabling and disabling reminders:** a toggle integrated into GNOME Quick Settings allows reminders to be enabled or disabled. The top bar icon is hidden when reminders are disabled. Re-enabling reminders starts a new 20-minute countdown.
- **Countdown:** the time remaining until the next reminder or the current reminder status is displayed in the OptiBreak menu.
- **Automatic suspension in full-screen mode:** an option allows the countdown to be paused when an application is displayed in full-screen mode. The countdown resumes when full-screen mode is exited. If a reminder is in progress when entering full-screen mode, it is interrupted and the countdown is reset.
- **Persistent preferences:** the reminder activation status, audio setting and automatic suspension in full-screen mode are saved locally and retained across sessions.
- **GNOME Shell integration:** all options are accessible from GNOME Quick Settings.

## Screenshots

The OptiBreak user interface is currently available in French only.

### Menu and configuration options

![OptiBreak menu and configuration options](screenshots/options.png)

### Indicator in the GNOME Shell top bar

![OptiBreak indicator in the top bar](screenshots/indicator.png)

### Visual reminder

![OptiBreak indicator during a visual reminder](screenshots/visual-reminder.png)

## Compatibility and requirements

- **Target environment:** GNOME Shell 43.
- **Version used for development:** GNOME Shell 43.9.
- **Other GNOME Shell versions:** compatibility has not been tested.
- **Programming language:** JavaScript (GJS).
- **Interface language:** French only.
- **Audio:** GStreamer, its GObject Introspection bindings and the components required for MP3 playback.
- **Installation and updates using Git:** Git (optional if installed manually).

## Installation

OptiBreak can be installed from its GitHub repository, either using Git or manually from a ZIP archive. Both methods install the extension for the current user and do not require administrator privileges.

### Method 1: Installation using Git

This method allows the extension to be downloaded from the terminal and subsequent updates to be retrieved using Git.

#### Installing Git (if necessary)

Installing Git beforehand may require administrator privileges.

To check whether Git is installed on the system, run:

```bash
git --version
```

If Git is not installed, run the command corresponding to your Linux distribution:

| Distribution | Command |
| --- | --- |
| Debian, Ubuntu and derivatives | `sudo apt update && sudo apt install git` |
| Fedora | `sudo dnf install git` |
| Arch Linux and derivatives | `sudo pacman -S git` |
| openSUSE | `sudo zypper install git` |

#### Download and installation

Run the following commands:

```bash
mkdir -p "${XDG_DATA_HOME:-$HOME/.local/share}/gnome-shell/extensions"
git clone --depth 1 https://github.com/Jibuus/OptiBreak.git \
  "${XDG_DATA_HOME:-$HOME/.local/share}/gnome-shell/extensions/optibreak@runbox.com"
```

The extension files are downloaded directly into the GNOME Shell local extensions directory.

### Method 2: Manual installation (without Git)

1. Open the [OptiBreak GitHub repository](https://github.com/Jibuus/OptiBreak).
2. Click **Code**, then **Download ZIP**.
3. Extract the downloaded archive.
4. Rename the extracted folder that directly contains the `metadata.json` file to `optibreak@runbox.com`.
5. In the file manager, show hidden files (`Ctrl + H` in GNOME Files), then navigate to `~/.local/share/gnome-shell/extensions/`. Create the directory if it does not exist.
6. Copy the `optibreak@runbox.com` folder into this directory.

The installed folder must contain the following files, among others, with no intermediate directory:

```text
optibreak@runbox.com/
├── extension.js
├── metadata.json
├── stylesheet.css
├── icons/
│   ├── oeil-b.svg
│   └── oeil-r.svg
└── audio/
    └── ding.mp3
```

These two methods are alternatives. If OptiBreak is already installed, follow the corresponding update procedure.

### Completing the installation (common to both methods)

#### 1. Reloading GNOME Shell

To allow GNOME Shell to detect the extension:

- **On X11:** press `Alt + F2`, type `r`, then press Enter.
- **On Wayland:** log out, then log back in.

#### 2. Enabling the extension

Run the following command:

```bash
gnome-extensions enable optibreak@runbox.com
```

The extension can also be enabled from the GNOME Extensions application, if installed.

#### 3. Verifying the installation

To check the status of the extension, run:

```bash
gnome-extensions info optibreak@runbox.com
```

Once enabled, the extension is accessible from GNOME Quick Settings.

## Updating

### Updating using Git

If OptiBreak was installed from the GitHub repository using Git, updates can be retrieved by running the following command:

```bash
git -C "${XDG_DATA_HOME:-$HOME/.local/share}/gnome-shell/extensions/optibreak@runbox.com" pull --ff-only
```

This procedure assumes that no changes incompatible with the update have been made to the local repository.

### Manual update

If OptiBreak was installed manually:

1. Download and extract the ZIP archive from the GitHub repository again.
2. Disable the extension from the GNOME Extensions application or by running `gnome-extensions disable optibreak@runbox.com`.
3. Replace the local `optibreak@runbox.com` folder with the newly extracted folder, renamed according to the manual installation procedure.

### Applying the changes

To apply the changes, reload GNOME Shell:

- **On X11:** press `Alt + F2`, type `r`, then press Enter.
- **On Wayland:** log out, then log back in.

If the extension was disabled for the update, re-enable it after reloading GNOME Shell.

User preferences are retained during the update, regardless of the method used.

## Configuration

User preferences are stored in the `~/.config/optibreak/settings.ini` file (or `$XDG_CONFIG_HOME/optibreak/settings.ini` if the `XDG_CONFIG_HOME` environment variable is set).

By default, visual reminders, audio reminders and automatic suspension in full-screen mode are enabled.

The countdown and reminder durations are defined in the source code and cannot be changed through the user interface. The time remaining until the next reminder is not retained across sessions.

## Uninstallation

OptiBreak can be uninstalled from the terminal without administrator privileges.

### Disabling and removing the extension

Run the following commands:

```bash
gnome-extensions disable optibreak@runbox.com
gnome-extensions uninstall optibreak@runbox.com
```

The extension can also be uninstalled from the GNOME Extensions application.

### Removing preferences (optional)

Uninstalling the extension does not remove locally stored preferences.

To also remove the configuration file, run:

```bash
rm -f "${XDG_CONFIG_HOME:-$HOME/.config}/optibreak/settings.ini"
```

If this file is retained, preferences will be restored if OptiBreak is reinstalled.

## Reporting issues

Bugs and suggestions for improvement can be reported in the [Issues section of the GitHub repository](https://github.com/Jibuus/OptiBreak/issues).

To help identify problems, the following information should be provided:

- The Linux distribution in use.
- The GNOME Shell version.
- The graphical session type (X11 or Wayland).
- The OptiBreak version.
- A description of the problem encountered.
- Steps to reproduce the problem.
- Any error messages.

## License

OptiBreak is distributed under the **GNU General Public License version 3 or later (GPLv3 or later)**.

The full license text is available in the [LICENSE](LICENSE) file.
