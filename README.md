# OptiBreak

**Prenez soin de vos yeux, une pause à la fois.**

OptiBreak est une extension pour **GNOME Shell** conçue pour encourager les pauses visuelles régulières lors d'une utilisation prolongée de l'ordinateur, en s'appuyant sur la **règle du 20-20-20**, une pratique couramment recommandée par les professionnels de la santé visuelle pour contribuer à réduire la fatigue visuelle numérique.

### La règle du 20-20-20

Le principe est simple : **toutes les 20 minutes, regarder un objet situé à au moins 20 pieds (environ 6 mètres) pendant 20 secondes.**

L'utilisation prolongée des écrans peut contribuer à la fatigue visuelle numérique, qui peut se manifester notamment par une sensation de fatigue oculaire, une sécheresse des yeux, une vision floue ou des maux de tête.

Prendre régulièrement de courtes pauses permet aux yeux de détourner temporairement leur attention des écrans et de relâcher l'effort de mise au point associé à la vision rapprochée.

### Les fondements scientifiques d'OptiBreak

OptiBreak s'inspire des recommandations de professionnels de la santé visuelle et des recherches scientifiques portant sur les bénéfices des pauses visuelles régulières.

Une étude menée par **Talens-Estarelles et al. (2023)**, publiée dans la revue *Contact Lens & Anterior Eye*, a étudié l'efficacité de la règle du 20-20-20.

Les chercheurs ont observé une amélioration des symptômes de fatigue visuelle numérique et de sécheresse oculaire chez les participants ayant suivi cette règle à l'aide de rappels automatisés pendant une période de deux semaines.

[Consulter l'étude scientifique sur PubMed](https://pubmed.ncbi.nlm.nih.gov/35963776/)

### Notre approche

OptiBreak facilite l'application de la règle du 20-20-20 en proposant des **rappels visuels discrets et des rappels sonores facultatifs**, directement intégrés à l'environnement de bureau GNOME.

## Fonctionnalités

- **Rappels visuels :** toutes les 20 minutes, l'icône d'OptiBreak alterne entre un œil normal et un œil rouge pendant 20 secondes.

- **Rappels sonores :** un signal sonore est émis au début et à la fin de chaque pause visuelle. Le son peut être activé ou désactivé indépendamment.

- **Activation et désactivation :** un bouton ON/OFF intégré aux paramètres rapides de GNOME permet d'activer ou de suspendre les rappels. Lorsque l'extension est désactivée depuis ce bouton, son icône disparaît de la barre supérieure.

- **Compte à rebours :** le temps restant avant le prochain rappel est affiché dans le menu déroulant d'OptiBreak.

- **Suspension en plein écran :** les rappels peuvent être automatiquement suspendus lorsqu'une application est utilisée en plein écran. Cette option est configurable.

- **Mémorisation des préférences :** l'état d'activation, le réglage sonore et la suspension en plein écran sont conservés entre les sessions.

- **Intégration à GNOME Shell :** OptiBreak est accessible depuis les paramètres rapides de GNOME, avec un menu déroulant permettant de consulter et de modifier les options.

## Compatibilité et prérequis

- **Environnement :** GNOME Shell 43.
- **Version utilisée pour le développement :** GNOME 43.9.
- **Autres versions de GNOME :** compatibilité non testée.
- **Langage :** JavaScript, avec les bibliothèques GJS de GNOME Shell.
- **Audio :** GStreamer est utilisé pour la lecture des rappels sonores.

OptiBreak fonctionne comme une extension de GNOME Shell et nécessite un environnement de bureau GNOME compatible.

L'extension peut être installée localement, sans publication préalable sur le site officiel des extensions GNOME.
