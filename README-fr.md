# OptiBreak

[English](README.md) | **Français**

OptiBreak est une extension pour **GNOME Shell** qui fournit des rappels visuels et sonores facultatifs destinés à faciliter l'application de la règle du 20-20-20 lors de l'utilisation d'un ordinateur.

## La règle du 20-20-20

La règle du 20-20-20 consiste à regarder, toutes les 20 minutes, un objet situé à au moins 20 pieds (environ 6 mètres) pendant 20 secondes.

L'utilisation prolongée des écrans peut être associée à des symptômes de fatigue visuelle numérique, notamment une fatigue oculaire, une sécheresse des yeux, une vision floue ou des maux de tête.

Cette règle vise à interrompre régulièrement l'effort de mise au point associé à la vision rapprochée.

## Référence scientifique

Une étude menée par **Talens-Estarelles et al. (2023)**, publiée dans la revue *Contact Lens & Anterior Eye*, a évalué les effets de la règle du 20-20-20 sur la fatigue visuelle numérique et la sécheresse oculaire.

Les chercheurs ont observé une diminution des symptômes rapportés par les participants après deux semaines d'application de cette règle à l'aide de rappels automatisés.

[Consulter l'étude scientifique sur PubMed](https://pubmed.ncbi.nlm.nih.gov/35963776/)

## Fonctionnalités

- **Rappels visuels :** après un compte à rebours de 20 minutes, l'icône d'OptiBreak située dans la barre supérieure alterne entre son apparence normale et une apparence rouge pendant 20 secondes, à intervalles de 500 millisecondes.
- **Rappels sonores :** un signal sonore est émis au début et à la fin de chaque rappel visuel lorsque cette option est activée.
- **Activation et désactivation des rappels :** un interrupteur intégré aux paramètres rapides de GNOME permet d'activer ou de désactiver les rappels. L'icône de la barre supérieure est masquée lorsque les rappels sont désactivés. La réactivation initialise un nouveau compte à rebours de 20 minutes.
- **Compte à rebours :** le temps restant avant le prochain rappel ou l'état des rappels est affiché dans le menu d'OptiBreak.
- **Suspension automatique en plein écran :** une option permet de suspendre le compte à rebours lorsqu'une application est affichée en plein écran. Le compte à rebours reprend à la sortie du mode plein écran. Si un rappel est en cours lors du passage en plein écran, il est interrompu et le compte à rebours est réinitialisé.
- **Mémorisation des préférences :** l'état d'activation des rappels, le réglage sonore et la suspension automatique en plein écran sont enregistrés localement et conservés entre les sessions.
- **Intégration à GNOME Shell :** l'ensemble des options est accessible depuis les paramètres rapides de GNOME.

## Captures d'écran

L'interface d'OptiBreak est actuellement disponible uniquement en français.

### Menu et options de configuration

![Menu et options de configuration d'OptiBreak](screenshots/options.png)

### Indicateur dans la barre supérieure de GNOME Shell

![Indicateur d'OptiBreak dans la barre supérieure](screenshots/indicator.png)

### Rappel visuel

![Indicateur d'OptiBreak pendant un rappel visuel](screenshots/visual-reminder.png)

## Compatibilité et prérequis

- **Environnement cible :** GNOME Shell 43.
- **Version utilisée pour le développement :** GNOME Shell 43.9.
- **Autres versions de GNOME Shell :** compatibilité non testée.
- **Langage de programmation :** JavaScript (GJS).
- **Langue de l'interface :** français uniquement.
- **Audio :** GStreamer, ses bindings GObject Introspection et les composants nécessaires à la lecture des fichiers MP3.
- **Installation et mise à jour avec Git :** Git (facultatif si l'installation est effectuée manuellement).

## Installation

OptiBreak peut être installé depuis son dépôt GitHub, soit à l'aide de Git, soit manuellement à partir d'une archive ZIP. Les deux méthodes installent l'extension dans l'espace de l'utilisateur et ne nécessitent pas de droits administrateur.

### Méthode 1 : installation avec Git

Cette méthode permet de télécharger l'extension depuis le terminal et de récupérer ultérieurement les mises à jour à l'aide de Git.

#### Installation de Git (si nécessaire)

L'installation préalable de Git peut nécessiter des droits administrateur.

Pour vérifier si Git est installé sur le système, exécuter :

```bash
git --version
```

Si Git n'est pas installé, exécuter la commande correspondant à la distribution Linux utilisée :

| Distribution | Commande |
| --- | --- |
| Debian, Ubuntu et dérivées | `sudo apt update && sudo apt install git` |
| Fedora | `sudo dnf install git` |
| Arch Linux et dérivées | `sudo pacman -S git` |
| openSUSE | `sudo zypper install git` |

#### Téléchargement et installation

Exécuter les commandes suivantes :

```bash
mkdir -p "${XDG_DATA_HOME:-$HOME/.local/share}/gnome-shell/extensions"
git clone --depth 1 https://github.com/Jibuus/OptiBreak.git \
  "${XDG_DATA_HOME:-$HOME/.local/share}/gnome-shell/extensions/optibreak@runbox.com"
```

Les fichiers de l'extension sont ainsi téléchargés directement dans le répertoire des extensions locales de GNOME Shell.

### Méthode 2 : installation manuelle (sans Git)

1. Accéder au [dépôt GitHub d'OptiBreak](https://github.com/Jibuus/OptiBreak).
2. Cliquer sur **Code**, puis sur **Download ZIP** (télécharger l'archive ZIP).
3. Extraire l'archive téléchargée.
4. Renommer le dossier extrait contenant directement le fichier `metadata.json` en `optibreak@runbox.com`.
5. Dans le gestionnaire de fichiers, afficher les fichiers cachés (`Ctrl + H` dans Fichiers de GNOME), puis accéder au répertoire `~/.local/share/gnome-shell/extensions/`. Créer le répertoire s'il n'existe pas.
6. Copier le dossier `optibreak@runbox.com` dans ce répertoire.

Le dossier installé doit notamment contenir les fichiers suivants, sans répertoire intermédiaire :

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

Les deux méthodes sont alternatives. Si OptiBreak est déjà installé, suivre la procédure de mise à jour correspondante.

### Finalisation de l'installation (commune aux deux méthodes)

#### 1. Rechargement de GNOME Shell

Afin que GNOME Shell détecte l'extension :

- **Sous X11 :** appuyer sur `Alt + F2`, saisir `r`, puis appuyer sur Entrée.
- **Sous Wayland :** fermer la session utilisateur, puis se reconnecter.

#### 2. Activation de l'extension

Exécuter la commande suivante :

```bash
gnome-extensions enable optibreak@runbox.com
```

L'extension peut également être activée depuis l'application Extensions de GNOME, si celle-ci est installée.

#### 3. Vérification de l'installation

Pour consulter l'état de l'extension, exécuter :

```bash
gnome-extensions info optibreak@runbox.com
```

Une fois activée, l'extension est accessible depuis les paramètres rapides de GNOME.

## Mise à jour

### Mise à jour avec Git

Si OptiBreak a été installé depuis le dépôt GitHub à l'aide de Git, les mises à jour peuvent être récupérées en exécutant la commande suivante :

```bash
git -C "${XDG_DATA_HOME:-$HOME/.local/share}/gnome-shell/extensions/optibreak@runbox.com" pull --ff-only
```

Cette procédure suppose que le dépôt local n'a pas fait l'objet de modifications incompatibles avec la mise à jour.

### Mise à jour manuelle

Si OptiBreak a été installé manuellement :

1. Télécharger et extraire à nouveau l'archive ZIP depuis le dépôt GitHub.
2. Désactiver l'extension depuis l'application Extensions de GNOME ou à l'aide de la commande `gnome-extensions disable optibreak@runbox.com`.
3. Remplacer le dossier local `optibreak@runbox.com` par le nouveau dossier extrait, renommé conformément à la procédure d'installation manuelle.

### Application des modifications

Pour appliquer les modifications, recharger GNOME Shell :

- **Sous X11 :** appuyer sur `Alt + F2`, saisir `r`, puis appuyer sur Entrée.
- **Sous Wayland :** fermer la session utilisateur, puis se reconnecter.

Si l'extension a été désactivée pour la mise à jour, la réactiver après le rechargement de GNOME Shell.

Les préférences de l'utilisateur sont conservées lors de la mise à jour, quelle que soit la méthode utilisée.

## Configuration

Les préférences de l'utilisateur sont enregistrées dans le fichier `~/.config/optibreak/settings.ini` (ou `$XDG_CONFIG_HOME/optibreak/settings.ini` si la variable d'environnement `XDG_CONFIG_HOME` est définie).

Par défaut, les rappels visuels, les rappels sonores et la suspension automatique en plein écran sont activés.

La durée du compte à rebours et celle des rappels sont définies dans le code source et ne sont pas modifiables depuis l'interface utilisateur. Le temps restant avant le prochain rappel n'est pas conservé entre les sessions.

## Désinstallation

OptiBreak peut être désinstallé depuis le terminal, sans droits administrateur.

### Désactivation et suppression de l'extension

Exécuter les commandes suivantes :

```bash
gnome-extensions disable optibreak@runbox.com
gnome-extensions uninstall optibreak@runbox.com
```

L'extension peut également être désinstallée depuis l'application Extensions de GNOME.

### Suppression des préférences (facultative)

La désinstallation de l'extension ne supprime pas les préférences enregistrées localement.

Pour supprimer également le fichier de configuration, exécuter :

```bash
rm -f "${XDG_CONFIG_HOME:-$HOME/.config}/optibreak/settings.ini"
```

Si ce fichier est conservé, les préférences seront restaurées lors d'une éventuelle réinstallation d'OptiBreak.

## Signalement des problèmes

Les dysfonctionnements et les suggestions d'amélioration peuvent être signalés dans la section [Issues du dépôt GitHub](https://github.com/Jibuus/OptiBreak/issues).

Afin de faciliter l'identification des problèmes, il est recommandé de fournir les informations suivantes :

- La distribution Linux utilisée.
- La version de GNOME Shell.
- Le type de session graphique (X11 ou Wayland).
- La version d'OptiBreak.
- Une description du problème rencontré.
- Les étapes permettant de reproduire le problème.
- Les éventuels messages d'erreur.

## Licence

OptiBreak est distribué sous licence **GNU General Public License version 3 ou ultérieure (GPLv3 ou ultérieure)**.

Le texte intégral de la licence est disponible dans le fichier [LICENSE](LICENSE).
