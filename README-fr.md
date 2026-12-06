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
- **Version utilisée pour le développement et les tests :** GNOME Shell 43.9.
- **Autres versions de GNOME Shell :** compatibilité non testée.
- **Langage de programmation :** JavaScript (GJS).
- **Langue de l'interface :** français uniquement.
- **Audio (facultatif) :** GStreamer, ses bindings GObject Introspection et les composants nécessaires à la lecture des fichiers MP3. Ces dépendances ne sont pas nécessaires aux rappels visuels.
- **Git (facultatif) :** nécessaire uniquement pour l'installation et la mise à jour avec Git.

## Installation

OptiBreak peut être installé à partir d'une release GitHub ou à l'aide de Git. Les deux méthodes installent l'extension dans l'espace de l'utilisateur et ne nécessitent pas de droits administrateur.

### Méthode 1 : installation depuis une release GitHub 

1. Accéder à la [page des releases d'OptiBreak](https://github.com/Jibuus/OptiBreak/releases).
2. Sélectionner la version stable souhaitée et télécharger l'archive installable `optibreak-v1.0.0.zip` (pour la version 1.0.0). Ne pas utiliser les archives de code source générées automatiquement par GitHub avec cette procédure.
3. Ouvrir un terminal dans le répertoire contenant l'archive téléchargée et exécuter :

```bash
gnome-extensions install optibreak-v1.0.0.zip
```

Adapter le nom de l'archive à la version téléchargée. Il n'est pas nécessaire de l'extraire au préalable.

### Méthode 2 : installation avec Git

Cette méthode permet de télécharger l'état de la branche par défaut du dépôt et de récupérer ultérieurement les mises à jour à l'aide de Git. Cet état ne correspond pas nécessairement à la dernière release stable.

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

### Emplacement des fichiers installés

Quelle que soit la méthode d'installation utilisée, les fichiers de l'extension sont stockés dans le répertoire `~/.local/share/gnome-shell/extensions/optibreak@runbox.com/` par défaut, ou dans `$XDG_DATA_HOME/gnome-shell/extensions/optibreak@runbox.com/` si la variable d'environnement `XDG_DATA_HOME` est définie et non vide.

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

Il est recommandé d'utiliser la méthode de mise à jour correspondant à la méthode d'installation initiale afin de conserver le mode de gestion de l'extension.

### Mise à jour depuis une release GitHub

1. Télécharger l'archive installable de la version souhaitée depuis la [page des releases](https://github.com/Jibuus/OptiBreak/releases).
2. Noter si l'extension est activée afin de pouvoir rétablir son état après la mise à jour.
3. Si l'extension est active, la désactiver :

   ```bash
   gnome-extensions disable optibreak@runbox.com
   ```

4. Ouvrir un terminal dans le répertoire contenant l'archive et exécuter la commande suivante, en adaptant le nom de l'archive à la version téléchargée :

   ```bash
   gnome-extensions install --force optibreak-v1.0.0.zip
   ```

L'option `--force` remplace l'installation existante.

### Mise à jour avec Git

Si OptiBreak a été installé à l'aide de Git, noter si l'extension est activée, la désactiver si elle est active, puis exécuter la commande suivante pour récupérer les mises à jour de la branche suivie :

```bash
git -C "${XDG_DATA_HOME:-$HOME/.local/share}/gnome-shell/extensions/optibreak@runbox.com" pull --ff-only
```

Si des fichiers de l'extension ont été modifiés localement, Git peut refuser la mise à jour.

### Application des modifications

Pour appliquer les modifications, recharger GNOME Shell :

- **Sous X11 :** appuyer sur `Alt + F2`, saisir `r`, puis appuyer sur Entrée.
- **Sous Wayland :** fermer la session utilisateur, puis se reconnecter.

Si l'extension était activée avant la mise à jour, la réactiver après le rechargement de GNOME Shell, puis vérifier son état comme indiqué dans la procédure d'installation.

Les préférences sont enregistrées en dehors du répertoire de l'extension et ne sont pas supprimées par ces procédures de mise à jour.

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

Copyright © 2026 Jibuus.

OptiBreak est distribué sous licence **GNU General Public License version 3 ou ultérieure (GPLv3 ou ultérieure)**.

Le texte intégral de la licence est disponible dans le fichier [LICENSE](LICENSE).
