


NEXUS
Student Platform
Cahier des Charges
Plateforme numérique de gestion de la vie étudiante et de communication au sein d’un établissement
Version 1.0
Informations générales du projet
Projet	NEXUS — Student Platform
Type de projet	Application Web
Périmètre	Mini MVP — Un seul établissement
État actuel	Prototype frontend (Mock Data, localStorage)
Préparé par	Hamza Tyamani
Kamal Fettah
Mohamed Doraman
Version du document	1.0
 
Table des matières
1. Présentation générale du projet	5
1.1. Contexte	5
1.2. Description du projet	5
1.3. Problématique	5
1.4. Nature du livrable actuel	5
1.5. Conventions du document	6
2. Objectifs du projet	7
2.1. Objectif général	7
2.2. Objectifs spécifiques	7
3. Périmètre, état d’avancement et exclusions	8
3.1. Périmètre du MVP	8
3.2. Fonctionnalités exclues	9
3.3. État d’avancement : prototype frontend et travail backend futur	9
3.4. Limites du prototype	10
4. Acteurs, rôles et permissions	11
4.1. Vue d’ensemble	11
4.2. Étudiant (Student)	11
4.3. Représentant de classe (Class Representative)	11
4.4. Association	12
4.5. Directeur (Director)	12
4.6. Matrice des permissions	13
5. Spécifications fonctionnelles	15
5.1. Module d’authentification et d’inscription	15
5.2. Profils utilisateurs	16
5.3. Module des publications (Posts)	17
5.4. Réactions Like et Dislike	18
5.5. Module des commentaires (Comments)	19
5.6. Module des événements (Events)	20
5.7. Module des signalements des classes (Class Issues)	21
5.8. Notifications	23
5.9. Mon activité (My Activity)	24
5.10. Tableau de bord du directeur et gestion	25
5.11. Suppression et cohérence des données	27
6. Navigation, interface et responsive	29
6.1. Structure de l’interface	29
6.2. Exigences de navigation	29
6.3. Responsive design	29
7. Paramètres, langues et thèmes	30
7.1. Paramètres	30
7.2. Langues et direction du texte	30
7.3. Thèmes	30
8. Règles de gestion générales	32
9. Exigences non fonctionnelles	34
9.1. Sécurité	34
9.2. Ergonomie et expérience utilisateur	34
9.3. Performance	34
9.4. Maintenabilité	35
9.5. Internationalisation et thèmes	35
10. Architecture technique et technologies	36
10.1. Frontend (réalisé)	36
10.2. Architecture du frontend	36
10.3. Architecture cible	36
10.4. Exigences de préparation à l’intégration du backend	37
10.5. Backend retenu : Laravel (PHP)	37
10.6. Base de données : PostgreSQL	38
10.7. Stockage des images	38
10.8. API REST, versionnement, pagination et format des réponses	38
10.9. Documentation OpenAPI / Swagger	39
11. Modèle de données préliminaire	40
11.1. User	40
11.2. Class	40
11.3. Association	40
11.4. Representative	41
11.5. Post	41
11.6. Reaction	41
11.7. Event	42
11.8. EventRegistration	42
11.9. ClassIssue	42
11.10. Comment	43
11.11. Notification	43
11.12. Relations principales et contraintes d’intégrité	43
12. Contraintes et limitations	45
12.1. Périmètre institutionnel	45
12.2. Vérification des étudiants	45
12.3. Gestion des images	45
12.4. Gestion des données	45
12.5. Limites du prototype	45
13. Planification prévisionnelle	46
14. Tests et qualité	47
14.1. Niveaux de vérification	47
14.2. Scénarios à couvrir	47
14.3. Exigences d’exécution	48
14.4. Traçabilité et interprétation des résultats de test	48
15. Critères de validation et tests d’acceptation	50
15.1. Authentification et comptes	50
15.2. Publications, réactions et commentaires	50
15.3. Profils et activité	51
15.4. Événements	51
15.5. Représentants et signalements	51
15.6. Notifications	52
15.7. Administration	52
15.8. Interface, langues et thèmes	53
15.9. Exigences backend (statut BACKEND REQUIRED)	53
16. Décisions actées et points à clarifier	54
17. Évolutions ultérieures	55
18. Conclusion	56
 
1. Présentation générale du projet
1.1. Contexte
La communication entre les étudiants, les associations étudiantes, les représentants des classes et l’administration joue un rôle important dans la vie quotidienne d’un établissement de formation.
Cependant, les informations concernant les activités associatives, les événements, les annonces et les problèmes rencontrés par les étudiants sont souvent diffusées à travers différents canaux de communication, ce qui peut rendre leur consultation et leur suivi difficiles.
Le projet consiste donc à développer une plateforme web centralisée permettant d’améliorer la communication et de faciliter la gestion de la vie étudiante au sein d’un établissement.
1.2. Description du projet
La plateforme NEXUS — Student Platform permettra aux étudiants de consulter les publications des associations, de participer aux événements et d’interagir avec les autres utilisateurs.
Elle permettra également aux représentants des classes de signaler les problèmes rencontrés par leurs groupes et à la direction de suivre leur traitement.
Les associations pourront gérer leurs publications et leurs événements, tandis que le directeur disposera d’un espace d’administration pour gérer les utilisateurs, les associations, les représentants et les signalements.
Le projet est développé pour un seul établissement afin de tester le fonctionnement de la solution avant une éventuelle évolution vers une plateforme multi-établissements.
1.3. Problématique
Le projet vise à répondre aux problématiques suivantes :
•	Absence d’un espace centralisé pour les annonces et les activités étudiantes.
•	Difficulté pour les étudiants de suivre les événements organisés par les associations.
•	Manque d’un moyen structuré pour signaler les problèmes rencontrés dans les classes.
•	Difficulté pour la direction de suivre l’état de traitement des problèmes signalés.
•	Manque d’interaction entre les étudiants, les associations et l’administration.
1.4. Nature du livrable actuel
Le projet est actuellement réalisé sous la forme d’un prototype frontend reposant sur des données simulées (Mock Data) et sur le stockage local du navigateur (localStorage). Aucun serveur, aucune base de données de production, aucun système d’authentification sécurisé et aucun stockage permanent d’images n’ont été mis en œuvre à ce stade.
Ce cahier des charges décrit à la fois :
•	le comportement fonctionnel attendu de la plateforme, applicable au prototype frontend comme à la future solution complète ;
•	les exigences qui relèvent du futur backend (sécurité, persistance, autorisations côté serveur, stockage des fichiers), qui ne sont pas encore réalisées.
Le chapitre 3 présente de façon synthétique l’état d’avancement et la répartition entre le travail frontend et le travail backend restant.
1.5. Conventions du document
Terme	Signification
Student (Étudiant)	Compte de rôle STUDENT. Peut recevoir une désignation de représentant.
Representative (Représentant)	Désignation active accordée par le directeur à un compte STUDENT. Ce n’est pas un rôle de compte indépendant : un représentant reste un étudiant, avec des permissions et des responsabilités supplémentaires.
Association	Compte de rôle ASSOCIATION, créé par le directeur.
Director (Directeur)	Compte de rôle DIRECTOR, administrateur principal de la plateforme.
Class Issue (Signalement)	Problème signalé par un représentant au nom de sa classe.
My Activity	Vue privée de consultation des activités du compte authentifié.
Snapshot (instantané)	Copie lisible des informations d’un élément (titre, nom du directeur, date et heure) conservée dans une notification, indépendamment de l’existence ultérieure de l’élément.
Mock Data	Données simulées centralisées dans le frontend, utilisées à la place d’une API réelle.
Prototype frontend	Fonctionnalité réalisée dans l’interface, sur Mock Data et localStorage.
Backend futur	Travail restant : API, base de données, authentification et autorisations serveur, stockage des fichiers.

Les exigences sont identifiées par une référence (par exemple ATH-01, PST-02, ISS-03) afin d’en assurer la traçabilité entre les chapitres fonctionnels, les règles de gestion, les tests et les critères d’acceptation. Les encadrés « Statut dans le prototype » précisent, pour chaque module, ce qui est réalisé dans le prototype frontend et ce qui reste à réaliser côté serveur.
2. Objectifs du projet
2.1. Objectif général
Développer une plateforme web centralisée permettant d’améliorer la communication entre les étudiants, les associations, les représentants des classes et la direction de l’établissement.
2.2. Objectifs spécifiques
•	Centraliser les annonces et les publications des associations.
•	Faciliter la diffusion des informations concernant les événements.
•	Permettre aux étudiants de s’inscrire aux événements.
•	Donner aux représentants un moyen de signaler les problèmes de leurs classes.
•	Permettre à tous les comptes authentifiés de commenter les signalements.
•	Permettre à la direction de suivre et de gérer les problèmes signalés.
•	Simplifier la gestion des comptes étudiants et associatifs.
•	Offrir une interface simple, moderne et responsive.
•	Permettre d’identifier les auteurs des contenus, des commentaires et des réactions grâce à des profils consultables en lecture seule.
•	Permettre à chaque utilisateur de consulter sa propre activité (My Activity).
•	Informer les utilisateurs par des notifications internes, notamment lors des suppressions de contenu effectuées par la direction.
•	Offrir une interface multilingue (français, anglais, arabe) avec prise en charge des dispositions LTR/RTL et des thèmes clair et sombre.
3. Périmètre, état d’avancement et exclusions
3.1. Périmètre du MVP
Le MVP de la plateforme comprend les fonctionnalités suivantes :
1.	Inscription publique des étudiants, suivie d’une authentification automatique.
2.	Interface de connexion unique et déconnexion.
3.	Gestion des rôles et des autorisations.
4.	Consultation du fil d’actualité.
5.	Création et gestion des publications par les associations.
6.	Création de publications par le directeur et par les représentants, en plus des associations.
7.	Ajout d’images aux publications.
8.	Réactions LIKE et DISLIKE aux publications, avec consultation de la liste des utilisateurs ayant réagi pour chaque type, pour les quatre types de comptes.
9.	Commentaires sur les publications, avec affichage du nom et de la photo de leur auteur et accès à son profil.
10.	Réponses simples des associations aux commentaires de leurs propres publications (sans réponses imbriquées).
11.	Création et gestion des événements.
12.	Ajout d’affiches et d’images aux événements.
13.	Consultation de toutes les publications et de tous les événements par les quatre types d’utilisateurs (Student, Representative, Association, Director).
14.	Inscription et annulation de participation aux événements.
15.	Consultation des participants par les associations, pour leurs propres événements.
16.	Désignation des représentants par le directeur.
17.	Gestion d’un maximum de trois représentants actifs par classe.
18.	Création des signalements par les représentants, pour leur classe assignée.
19.	Consultation des signalements par les quatre types de comptes.
20.	Commentaires sur les signalements par tous les comptes authentifiés.
21.	Suivi des statuts des signalements par le directeur, et suppression d’un signalement ou d’un événement par le directeur.
22.	Pages de profil consultables en lecture seule.
23.	Page My Activity (consultation de sa propre activité).
24.	Notifications internes persistantes dans l’application.
25.	Paramètres de langue (français, anglais, arabe) et de thème (clair, sombre), avec prise en charge LTR/RTL.
26.	Tableau de bord administratif.
27.	Gestion des étudiants, des associations et des représentants, y compris la création des comptes associatifs, la désactivation et la réactivation des comptes.
28.	Changement de mot de passe obligatoire à la première connexion d’un compte associatif.
29.	Interface responsive (ordinateur, tablette, smartphone).
3.2. Fonctionnalités exclues
Pour conserver un périmètre de développement raisonnable, les fonctionnalités suivantes ne sont pas intégrées au MVP :
•	Assistant intelligent basé sur l’intelligence artificielle.
•	Messagerie privée entre utilisateurs.
•	Chat en temps réel.
•	Notifications en temps réel (notifications push, sockets et livraison en temps réel). Les notifications internes persistantes décrites au chapitre 5 ne sont pas concernées par cette exclusion.
•	Réservation des salles.
•	Intégration avec les emplois du temps.
•	Application mobile native.
•	Système avancé d’analyses et de statistiques.
•	Déploiement multi-établissements.
•	Vérification automatique de l’inscription réelle des étudiants.
•	Système de vote, d’accord/désaccord ou de soutien pour les signalements.
•	Liste d’amis, système de suivi (follow), stories et reels.
•	Réponses imbriquées aux commentaires et fils de réponses multiples.
•	Champ « Institution » dans les formulaires (périmètre mono-établissement).
Les interactions sociales se limitent aux publications, aux réactions, aux commentaires, aux réponses simples des associations et aux profils consultables. Ces fonctionnalités exclues pourront être étudiées lors d’évolutions ultérieures (chapitre 17).
3.3. État d’avancement : prototype frontend et travail backend futur
Le tableau suivant distingue ce qui est réalisé dans le prototype frontend de ce qui reste à réaliser côté serveur. Il ne constitue pas un rapport de test : il décrit la nature de chaque fonctionnalité, pas son niveau de validation.
Domaine	État actuel	Travail backend futur
Interface frontend	Implémentée	Maintenance et améliorations
Navigation et protection des routes	Implémentées dans le frontend (routes protégées, navigation par rôle)	Autorisation côté serveur pour chaque opération
Inscription et connexion	Implémentation de prototype (Mock Data, localStorage)	Authentification de niveau production : hachage des mots de passe, sessions ou jetons sécurisés
Comptes associatifs et changement de mot de passe obligatoire	Implémentation de prototype (Mock Data, localStorage)	Création atomique User + Association, hachage serveur, gestion sécurisée des mots de passe temporaires
Profils utilisateurs	Fonctionnalité frontend sur Mock Data	API et base de données persistante
My Activity	Fonctionnalité frontend sur Mock Data	Historique d’activité persistant et filtré côté serveur
Publications et commentaires	Fonctionnalité frontend sur Mock Data	Persistance backend, modération côté serveur
Réactions (Like / Dislike)	Fonctionnalité frontend sur Mock Data	Persistance backend, contrainte d’unicité en base
Événements et inscriptions	Fonctionnalité frontend sur Mock Data	Services backend et persistance (capacité, doublons, dates, concurrence)
Signalements (Class Issues)	Fonctionnalité frontend sur Mock Data	Workflow backend et persistance
Notifications	Fonctionnalité frontend / simulation (Mock Data, localStorage)	Système de notifications côté serveur
Tableau de bord et gestion (étudiants, associations, représentants)	Fonctionnalité frontend sur Mock Data	Services d’administration et persistance côté serveur
Langues, RTL/LTR et thèmes	Implémentés dans le frontend	Éventuelle persistance des préférences côté serveur (à décider)
Images	Gestion et aperçu côté frontend	Téléversement réel, validation serveur et stockage sécurisé des fichiers
Base de données	localStorage pour le prototype	Base de données réelle et migrations
Authentification et sécurité	Implémentation de prototype	Authentification et sécurité de niveau production

3.4. Limites du prototype
•	Le localStorage n’est adapté qu’au prototype actuel. Il ne constitue ni une base de données sécurisée, ni un mécanisme d’autorisation : les données qu’il contient sont accessibles et modifiables par l’utilisateur du navigateur.
•	Les routes protégées et le contrôle des rôles côté frontend servent à l’ergonomie et à la cohérence du parcours utilisateur. Ils ne remplacent pas la vérification des permissions côté serveur, indispensable en production.
•	Les images ne sont pas stockées de manière permanente dans le prototype (aperçu et données locales uniquement).
•	La technologie backend est officiellement retenue : Laravel (PHP) avec PostgreSQL. Les choix détaillés et les exigences de l’architecture cible sont définis au chapitre 10.
4. Acteurs, rôles et permissions
4.1. Vue d’ensemble
La plateforme comporte trois rôles de compte : Student, Association et Director. Les représentants de classe ne constituent pas un quatrième rôle de compte.
Important : Un représentant de classe (Student Representative) est un étudiant. Il s’agit d’une désignation active accordée par le directeur à un compte STUDENT ; le représentant conserve son identité, son compte et toutes les fonctionnalités d’un étudiant, et reçoit des permissions et responsabilités supplémentaires liées à sa classe. REPRESENTATIVE n’est jamais un rôle de connexion indépendant. Lorsque sa désignation est retirée, il redevient un étudiant ordinaire.

Rôle de compte	Création du compte	Description
Student	Inscription publique (page Register)	Utilisateur de la plateforme. Peut être désigné représentant de sa classe.
Association	Créé par le directeur	Compte d’une association étudiante. Gère ses publications et ses événements.
Director	Compte préconfiguré (pas d’inscription publique)	Administrateur principal de la plateforme.

4.2. Étudiant (Student)
L’étudiant est un utilisateur qui possède un compte sur la plateforme. Il peut :
•	Créer son compte via un formulaire d’inscription public.
•	Se connecter et se déconnecter.
•	Consulter les publications de la plateforme, notamment celles des associations.
•	Aimer ou ne pas aimer (Like / Dislike) une publication, modifier ou retirer sa réaction.
•	Consulter les listes d’utilisateurs ayant réagi à une publication.
•	Consulter les détails des événements.
•	S’inscrire à un événement et annuler son inscription.
•	Consulter les commentaires des publications et ajouter des commentaires.
•	Consulter tous les signalements (Class Issues).
•	Commenter les signalements publiés par les représentants (tous les comptes authentifiés).
•	Supprimer ses propres commentaires.
•	Consulter les profils des autres utilisateurs en lecture seule et sa propre activité (My Activity).
•	Recevoir et consulter des notifications.
Un étudiant ordinaire (non représentant) ne peut ni créer de publication, ni créer de signalement.
4.3. Représentant de classe (Class Representative)
Le représentant est un étudiant désigné par le directeur pour représenter sa classe. Il conserve toutes les fonctionnalités normales d’un étudiant, y compris l’inscription aux événements. En plus, tant que sa désignation est active, il peut :
•	Publier des signalements concernant sa classe, uniquement pour la classe à laquelle il est affecté.
•	Consulter les signalements, dont ceux qu’il a publiés.
•	Modifier ses propres signalements tant que leur statut est PENDING.
•	Supprimer ses propres signalements, quel que soit leur statut.
•	Créer des publications et gérer ses propres publications, conformément aux règles de modération.
Chaque classe peut avoir un maximum de trois représentants actifs. La désignation d’un représentant est effectuée exclusivement par le directeur.
4.4. Association
Chaque association possède un compte créé par le directeur. L’association peut :
•	Se connecter à son espace (changement de mot de passe obligatoire à la première connexion).
•	Créer, modifier et supprimer ses propres publications.
•	Ajouter une image à une publication.
•	Réagir (LIKE / DISLIKE) aux publications.
•	Consulter les commentaires de ses publications et y répondre (réponses simples, non imbriquées).
•	Créer, modifier et supprimer ses propres événements.
•	Ajouter une affiche ou une image de couverture à un événement.
•	Consulter la liste des étudiants inscrits à ses propres événements uniquement.
•	Consulter l’ensemble des publications, des événements et des signalements de la plateforme.
Une association ne peut modifier ou supprimer que ses propres publications et événements. Elle ne peut ni s’inscrire à un événement, ni annuler une inscription, ni créer ou modifier un signalement.
4.5. Directeur (Director)
Le directeur est l’administrateur principal de la plateforme. Son compte est créé et configuré à l’avance : il ne peut pas être créé via le formulaire public d’inscription. Il peut :
•	Consulter le tableau de bord et l’ensemble des publications, des événements et des signalements.
•	Consulter la liste des étudiants inscrits et leurs informations.
•	Désactiver ou réactiver un compte étudiant.
•	Créer et gérer les comptes des associations ; modifier leurs informations ; réinitialiser explicitement leur mot de passe ; désactiver ou réactiver un compte associatif.
•	Désigner les représentants des classes et retirer cette désignation.
•	Créer des publications et réagir (LIKE / DISLIKE) aux publications.
•	Gérer et modérer les publications et les commentaires ; supprimer les contenus inappropriés.
•	Consulter les signalements des classes et les commentaires associés ; modifier le statut de traitement des signalements.
•	Supprimer tout événement et tout signalement, après confirmation.
Le directeur ne peut ni s’inscrire à un événement, ni annuler une inscription.
Important : Le directeur ne crée pas les comptes étudiants. Les étudiants s’inscrivent eux-mêmes librement sur la plateforme.
 
4.6. Matrice des permissions
Le tableau synthétise les permissions de la plateforme. « À clarifier » signale un point que les exigences existantes ne tranchent pas explicitement (voir chapitre 16).
Action	Student	Représentant	Association	Director
Consulter publications et événements	Oui	Oui	Oui	Oui
Créer une publication	Non	Oui	Oui	Oui
Modifier / supprimer ses propres publications	Non	Oui (ses propres uniquement)	Oui (ses propres uniquement)	Modification de ses propres : Oui ; modération/suppression de toute publication : Oui
Modérer / supprimer toute publication	Non	Non	Non	Oui
Réagir (LIKE / DISLIKE)	Oui	Oui	Oui	Oui
Commenter publications et signalements	Oui	Oui	Oui (sur Posts et Issues ; réponses sur ses propres Posts uniquement)	Oui (sur Posts et Issues)
Supprimer ses propres commentaires	Oui	Oui	Oui	Oui
Supprimer tout commentaire	Non	Non	Non	Oui
Créer un événement	Non	Non	Oui	Non
Modifier / supprimer ses propres événements	Non	Non	Oui	Non applicable
Supprimer tout événement	Non	Non	Non	Oui (avec notifications)
S’inscrire à un événement / annuler une inscription	Oui	Oui	Non	Non
Consulter les participants d’un événement	Non	Non	Oui (ses événements uniquement)	Non
Consulter les signalements	Oui	Oui	Oui	Oui
Créer un signalement	Non	Oui (classe assignée uniquement)	Non	Non
Modifier son propre signalement	Non	Oui (statut PENDING uniquement)	Non	Selon modération
Modifier le statut d’un signalement	Non	Non	Non	Oui
Supprimer un signalement	Non	Oui (ses propres signalements, tout statut)	Non	Oui (tout signalement, avec notifications)
Gérer étudiants, associations, représentants	Non	Non	Non	Oui
Consulter un profil (lecture seule)	Oui	Oui	Oui	Oui
Consulter sa propre activité (My Activity)	Oui	Oui	Oui	Oui
Recevoir des notifications	Oui	Oui	Oui	Oui

Le droit de consultation d’un contenu ne confère pas le droit de le créer, de le modifier ou d’en changer le statut. Le champ createdById (ou authorId) établit l’auteur d’une activité mais ne confère pas, à lui seul, un droit de gestion sur tout contenu.
Statut dans le prototype : Les contrôles de rôle sont appliqués dans les routes et dans la couche de services du frontend. Ils doivent être réimplémentés et appliqués côté serveur pour chaque opération lors de la mise en place du backend.

5. Spécifications fonctionnelles
Ce chapitre décrit les modules fonctionnels de la plateforme. Sauf indication contraire, les règles décrites s’appliquent au prototype frontend et constituent la référence pour le futur backend.
5.1. Module d’authentification et d’inscription
Ce module permet aux utilisateurs d’accéder à la plateforme selon leur rôle.
5.1.1. Inscription des étudiants
L’inscription est publique, réservée aux étudiants, et accessible depuis la page Register. Le formulaire d’inscription doit contenir les champs suivants :
Champ	Description	Obligatoire
Nom complet	Nom et prénom de l’étudiant	Oui
Groupe / Classe	Classe de l’étudiant, choisie parmi les classes disponibles dans le système, par exemple DEV201	Oui
Adresse e-mail	Adresse e-mail unique parmi tous les comptes de la plateforme	Oui
Mot de passe	Mot de passe personnel	Oui

Règles de fonctionnement :
Réf.	Exigence
ATH-01	L’inscription publique est réservée aux étudiants. Il n’existe aucune inscription publique de directeur ni d’association.
ATH-02	L’étudiant peut créer son compte sans validation préalable du directeur.
ATH-03	L’adresse e-mail doit être unique parmi tous les comptes de la plateforme, quel que soit leur rôle.
ATH-04	La classe est obligatoire et doit correspondre à une classe existante ; l’identifiant de classe est enregistré et l’appartenance de l’étudiant à sa classe doit rester cohérente.
ATH-05	Le rôle STUDENT est attribué automatiquement par le système (par le backend dans la solution cible). L’utilisateur ne peut ni choisir ni modifier son rôle pendant l’inscription.
ATH-06	Le mot de passe doit être stocké sous forme hachée et sécurisée (exigence backend) et n’est jamais exposé.
ATH-07	Le compte devient actif après une inscription réussie.
ATH-08	Après une inscription réussie, l’étudiant est automatiquement authentifié et redirigé vers la route Home existante /feed. Il n’est pas renvoyé vers la page de connexion pour une seconde connexion.

5.1.2. Connexion
Réf.	Exigence
ATH-09	Une seule interface de connexion est utilisée par STUDENT, ASSOCIATION et DIRECTOR ; aucun sélecteur de rôle n’est présenté.
ATH-10	La connexion identifie le compte à partir de ses identifiants et applique les permissions correspondant au compte et, le cas échéant, à sa désignation active de représentant.
ATH-11	Le compte DIRECTOR est préconfiguré. Aucune inscription publique de directeur n’existe.
ATH-12	L’accès aux fonctionnalités dépend du rôle de l’utilisateur et de sa désignation éventuelle. Un compte désactivé ne peut pas se connecter (voir 5.1.4).

5.1.3. Gestion des sessions
La plateforme doit permettre :
•	La connexion sécurisée.
•	La déconnexion.
•	La protection des routes privées.
•	Le contrôle des autorisations selon le rôle.
Réf.	Exigence
ATH-13	La session du prototype reste cohérente après actualisation de la page.
ATH-14	En production, la session est validée côté serveur ; l’identité de l’utilisateur est déduite de la session ou du jeton validé, jamais d’une information fournie par le client (voir 10.4).

5.1.4. Gestion des comptes
Les mots de passe ont une longueur minimale de 8 caractères. Ils sont hachés avec Hash::make() et ne sont jamais enregistrés en clair, journalisés ni retournés par l’API. Lors d’un changement de mot de passe, le nouveau mot de passe doit être différent du mot de passe courant et la confirmation doit correspondre ; aucune complexité additionnelle de caractères n’est imposée. Pour une association, mustChangePassword impose le changement au premier accès et après une réinitialisation explicite par le directeur.
Le directeur peut désactiver ou réactiver les comptes étudiants et associatifs. La désactivation doit empêcher l’accès au compte (connexion impossible) sans supprimer automatiquement les données et l’historique associés (publications, commentaires, événements, profil). La réactivation rétablit la possibilité de connexion.
Statut dans le prototype : L’inscription, la connexion, la session et la protection des routes sont simulées dans le frontend (Mock Data, localStorage). Une authentification de niveau production (hachage des mots de passe, sessions ou jetons sécurisés, autorisations serveur) reste à réaliser.

5.2. Profils utilisateurs
Chaque compte dispose d’une page de profil. Cette page permet d’identifier l’auteur d’une publication, d’un commentaire ou d’une réaction, sans donner accès à son compte.
5.2.1. Contenu du profil
Type de compte	Informations affichées
Tous les comptes	Nom complet.
Photo de profil si elle existe ; sinon l’interface peut afficher des initiales.
Rôle ou type de compte : étudiant, représentant, association ou directeur.
Étudiant	Classe ou groupe.
Représentant	Classe et indication de sa désignation de représentant.
Association	Nom de l’association et informations publiques pertinentes (notamment la description).

5.2.2. Consultation d’un profil et cohérence des photos
Réf.	Exigence
PRF-01	Un utilisateur peut cliquer sur le nom ou sur la photo de profil d’un autre utilisateur pour ouvrir son profil.
PRF-02	La consultation d’un profil est strictement en lecture seule. Elle ne permet jamais de se connecter en tant que cet utilisateur, d’accéder à ses identifiants ou d’effectuer des actions en son nom.
PRF-03	Les données sensibles (mot de passe, jetons, informations internes) ne sont jamais exposées, et les profils publics n’exposent aucune donnée d’authentification.
PRF-04	Les informations visibles sont limitées à celles nécessaires à l’identification et au fonctionnement de la plateforme ; elles peuvent varier selon le type de compte et les règles de visibilité.
PRF-05	La photo de profil d’un utilisateur doit rester cohérente dans toute l’application : publications, commentaires, réactions, listes de réactions, résultats de recherche d’utilisateurs, listes de classes et profils publics.
PRF-06	Les informations affichées (nom, photo, type de compte) proviennent du profil associé à l’identifiant de l’utilisateur ; elles ne sont pas dupliquées comme données indépendantes dans chaque contenu.
PRF-07	La source de vérité de la photo de profil est le champ avatarUrl du compte User enregistré (users[].avatarUrl dans le modèle Mock Data actuel).
PRF-08	Les composants résolvent le profil le plus récent à partir de l’identifiant User ; ils ne conservent pas de copies figées issues des données initiales (seed) susceptibles de devenir obsolètes.
PRF-09	Après une modification réussie, la nouvelle photo est cohérente partout où l’utilisateur apparaît (PRF-05).
PRF-10	Si l’enregistrement de la photo échoue, l’aperçu non enregistré est abandonné et l’avatar persistant précédent reste affiché.

Statut dans le prototype : Pages de profil, liens vers les profils et photos de profil fonctionnent sur Mock Data. Une API et une base de données persistante sont nécessaires, ainsi qu’un téléversement et un stockage réels pour les photos.

5.3. Module des publications (Posts)
Ce module permet de partager des informations avec les étudiants. Les publications peuvent être créées par les associations, par le directeur et par les représentants de classe (étudiants disposant d’une désignation active). Un étudiant qui n’est pas représentant ne peut pas créer de publication.
5.3.1. Création d’une publication
Champ	Description
Contenu / Description	Texte de la publication
Image	Image facultative
Auteur	Association, directeur ou représentant ayant publié le contenu (identifiant de l’auteur)
Date de publication	Date de création
Date de mise à jour	Date de dernière modification

L’auteur peut publier une annonce avec ou sans image.
5.3.2. Consultation des publications
Tous les rôles authentifiés (Student, Representative, Association et Director) peuvent consulter le fil d’actualité (Feed). Chaque publication affiche :
•	L’auteur : son nom, sa photo de profil et son type de compte, cliquables pour ouvrir son profil en lecture seule.
•	Le contenu de la publication.
•	L’image, si elle existe.
•	La date de publication.
•	Le nombre de Likes et le nombre de Dislikes.
•	Les commentaires.
5.3.3. Gestion des publications
•	L’association peut créer, modifier et supprimer uniquement ses propres publications.
•	Le représentant peut créer des publications et gérer ses propres publications, conformément aux règles de modération.
•	Le directeur peut créer des publications et modérer ou supprimer n’importe quelle publication.
Réf.	Exigence
PST-01	Chaque publication doit être correctement attribuée à son créateur, quel que soit son rôle.
PST-02	Les images pertinentes des publications doivent être affichées de manière lisible et sans débordement sur ordinateur, tablette et smartphone.
PST-03	Le contenu rédigé par les utilisateurs n’est pas traduit automatiquement (voir chapitre 7).
PST-04	Un étudiant ordinaire, sans désignation active de représentant, ne peut pas créer de publication.

Statut dans le prototype : Création, affichage, modification, suppression et affichage des images fonctionnent dans le frontend sur Mock Data. Les images ne bénéficient d’aucun stockage permanent ; la persistance et la modération côté serveur restent à réaliser.

5.4. Réactions Like et Dislike
Le système de réactions comprend deux types explicites : LIKE et DISLIKE. Tous les comptes authentifiés (STUDENT, REPRESENTATIVE, ASSOCIATION et DIRECTOR) peuvent consulter les publications et réagir ; le droit de réagir ne dépend pas du droit de créer une publication. Chaque utilisateur peut avoir au maximum une réaction active par publication. Il peut ajouter une réaction, la modifier (passer de LIKE à DISLIKE ou inversement) ou la retirer.
Réf.	Exigence
RCT-01	La publication affiche séparément le nombre de Likes et le nombre de Dislikes, de façon visible ; ces compteurs sont recalculés après chaque action.
RCT-02	Cliquer sur le nombre de Likes ouvre la liste des utilisateurs ayant réagi LIKE ; cliquer sur le nombre de Dislikes ouvre la liste des utilisateurs ayant réagi DISLIKE.
RCT-03	Chaque entrée de ces listes affiche au minimum le nom et la photo de profil de l’utilisateur.
RCT-04	Les noms et les photos de ces listes sont cliquables et ouvrent le profil public en lecture seule de l’utilisateur.
RCT-05	Le bouton Like à l’état actif utilise un état visuel de couleur bleue de style Facebook.
RCT-06	Le comportement visuel du bouton Like actif doit rester cohérent en thème clair et en thème sombre.
RCT-07	Le style bleu du Like ne doit pas être appliqué aux autres boutons de l’application : ceux-ci conservent leurs couleurs et styles sémantiques propres.
RCT-08	Un même utilisateur ne peut pas avoir plusieurs réactions actives sur la même publication (contrainte d’unicité sur le couple userId / postId dans la solution cible).
RCT-09	Les quatre types de comptes peuvent réagir ; cette règle remplace toute restriction antérieure aux seuls étudiants.

Statut dans le prototype : Réactions, compteurs, listes d’utilisateurs et styles fonctionnent sur Mock Data. La persistance backend et la contrainte d’unicité en base restent à réaliser.

5.5. Module des commentaires (Comments)
Les commentaires permettent aux utilisateurs de communiquer autour des publications et des signalements.
5.5.1. Fonctionnalités
Tous les comptes authentifiés (STUDENT, REPRESENTATIVE actif, ASSOCIATION et DIRECTOR) peuvent ajouter des commentaires aux publications et aux Class Issues, sous réserve des règles de modération. L’association peut également répondre aux commentaires uniquement sur ses propres publications. Une réponse d’association est un commentaire ordinaire, non imbriqué, rattaché à la publication ; aucune réponse à une réponse n’est prévue. Chaque auteur peut supprimer ses propres commentaires. Le directeur peut supprimer tout commentaire, quel que soit son auteur ou sa cible.
•	Ajouter un commentaire (tout utilisateur authentifié sur une publication ou un signalement, selon les autorisations de la plateforme).
•	Consulter les commentaires.
•	Supprimer son propre commentaire.
•	Permettre au directeur de supprimer n’importe quel commentaire.
•	Permettre aux associations de répondre aux commentaires publiés sur leurs propres publications.
5.5.2. Règles
Réf.	Exigence
CMT-01	Chaque commentaire affiche le nom et la photo de profil de son auteur.
CMT-02	Le nom et la photo de l’auteur sont cliquables et ouvrent son profil en lecture seule.
CMT-03	Une Association peut répondre aux commentaires publiés sur ses propres publications. La réponse est un commentaire simple rattaché à la même publication. Les réponses imbriquées, les fils de réponses multiples et la messagerie privée ne sont pas prévus.
CMT-04	Un commentaire doit être rattaché à une seule cible : soit une publication, soit un signalement, jamais les deux simultanément et jamais aucune des deux. Cette règle doit être garantie par la validation métier et, autant que possible, par les contraintes de la base de données.

Statut dans le prototype : Fonctionnalité frontend sur Mock Data ; persistance et contraintes d’intégrité à réaliser côté backend.

5.6. Module des événements (Events)
Ce module permet aux associations d’organiser et de promouvoir leurs événements. Tous les comptes authentifiés peuvent consulter les événements disponibles.
5.6.1. Création d’un événement
Champ	Description
Titre	Nom de l’événement
Description	Présentation de l’événement
Image de couverture / Affiche	Image de promotion
Date	Date de l’événement
Heure de début	Heure de commencement
Heure de fin	Heure de fin, facultative
Lieu	Emplacement de l’événement
Association organisatrice	Association responsable
Nombre maximum de participants	Facultatif

5.6.2. Consultation des événements
Les utilisateurs peuvent consulter :
•	La liste des événements.
•	Les informations détaillées.
•	La date et les horaires.
•	Le lieu.
•	L’association organisatrice.
•	L’image de couverture.
•	Le nombre de places disponibles, si une limite est définie.
5.6.3. Participation aux événements
Seul un compte ayant le rôle STUDENT peut s’inscrire à un événement ou annuler son inscription. Les représentants sont des étudiants et disposent des mêmes droits. Les rôles ASSOCIATION et DIRECTOR ne peuvent ni s’inscrire ni annuler une inscription ; cette règle est appliquée dans la couche de services et, dans la solution cible, côté serveur.
Règle	Description
Pas de doublon	Un étudiant ne peut pas s’inscrire deux fois au même événement.
Capacité	L’inscription est impossible si la capacité maximale est atteinte, y compris en cas de requêtes concurrentes dans la solution cible.
Date	L’inscription est impossible après la date de l’événement.
Annulation	L’annulation d’une inscription libère une place si une limite existe.
Participants	L’association organisatrice peut consulter la liste des participants de ses propres événements uniquement.
Cohérence	L’état d’inscription et le nombre de participants doivent être cohérents entre la liste des événements, le détail d’un événement et le tableau de bord.

5.6.4. Gestion des événements
•	L’association peut créer, modifier et supprimer ses propres événements.
La modification d’un événement après l’existence d’inscriptions ne supprime ni ne modifie automatiquement les inscriptions déjà enregistrées : celles-ci sont conservées et restent associées à l’événement. Le backend doit refuser toute réduction de maxParticipants à une valeur inférieure au nombre actuel d’inscrits. Après la date de l’événement, aucune nouvelle inscription ne peut être créée ; l’événement et son historique d’inscriptions restent consultables pour revue et traçabilité. Les champs de création comprennent un numéro de téléphone obligatoire et un message facultatif, conformément aux exigences fonctionnelles.
•	Le directeur peut supprimer tout événement, même s’il comporte des inscriptions ; les inscriptions dépendantes sont alors supprimées proprement avec l’événement (voir 5.11).
•	Les étudiants et les représentants ne suppriment pas le contenu d’autrui.
5.6.5. Présentation des cartes d’événements
Réf.	Exigence
EVT-01	Les cartes d’événements sont compactes, lisibles et nettement séparées les unes des autres.
EVT-02	La bordure ou le séparateur d’une carte doit être visiblement assez marqué ; un trait trop fin ne suffit pas.
EVT-03	Les informations sont hiérarchisées : titre, organisateur, date et heure, lieu, description, statut d’inscription et participants.
EVT-04	Les cartes excessivement hautes et les marges intérieures inutiles sont à éviter.
EVT-05	L’image de l’événement est affichée lorsqu’elle existe.

Statut dans le prototype : Création, affichage, inscription et annulation fonctionnent sur Mock Data. Les services backend, la persistance et le stockage réel des affiches restent à réaliser.

5.7. Module des signalements des classes (Class Issues)
Ce module permet aux représentants de signaler les problèmes rencontrés par les étudiants de leur classe. Il réutilise le modèle ClassIssue existant ; aucun modèle parallèle ne doit être créé.
5.7.1. Création d’un signalement
Seul un étudiant disposant d’une désignation REPRESENTATIVE active peut publier un signalement, uniquement pour la classe à laquelle il est affecté. Un étudiant non représentant ne peut pas en créer. Chaque signalement contient :
Champ	Description
Titre	Titre du problème
Description	Explication détaillée
Classe	Groupe concerné
Représentant	Étudiant ayant publié le signalement
Date de publication	Date de création
Statut	État actuel du traitement

5.7.2. Consultation et commentaires
Tous les comptes authentifiés (STUDENT, REPRESENTATIVE, ASSOCIATION et DIRECTOR) peuvent consulter les signalements. Les étudiants peuvent ajouter des commentaires afin d’expliquer la situation, de partager leur expérience ou de donner des précisions. Ces commentaires permettent de :
•	Donner des précisions sur le problème.
•	Partager les difficultés rencontrées.
•	Exprimer des observations.
•	Participer à la discussion autour du problème.
Les commentaires affichent le nom et la photo de leur auteur, avec un lien vers son profil. Aucun vote, bouton d’accord/désaccord, mécanisme de soutien, réponse imbriquée ou messagerie privée n’est prévu pour les signalements.
5.7.3. Droits sur les signalements
Réf.	Exigence
ISS-01	Seul un étudiant disposant d’une désignation REPRESENTATIVE active peut créer un Class Issue, et uniquement pour la classe à laquelle il est affecté.
ISS-02	Tous les comptes authentifiés (STUDENT, REPRESENTATIVE, ASSOCIATION et DIRECTOR) peuvent consulter les Class Issues.
ISS-03	Le droit de consultation ne donne pas le droit de créer, modifier ou changer le statut des Class Issues.
ISS-04	Le représentant peut modifier uniquement ses propres Class Issues, et seulement lorsque leur statut est PENDING.
ISS-05	Dès qu’un Class Issue quitte le statut PENDING, son auteur ne peut plus le modifier.
ISS-06	Le représentant peut supprimer ses propres Class Issues quel que soit leur statut.
ISS-07	Seul le DIRECTOR peut modifier le statut d’un Class Issue et effectuer sa modération administrative (suppression). Le DIRECTOR ne peut pas modifier le titre ni la description du signalement.
ISS-08	Les statuts sont PENDING, VIEWED, IN_PROGRESS et RESOLVED. VIEWED enregistre la consultation et ne signifie pas que le problème est résolu.
ISS-09	Les métadonnées viewedAt et viewedBy sont conservées lorsque le directeur consulte un signalement.
Le représentant auteur peut modifier le titre et la description de son propre signalement uniquement tant que le statut est PENDING. Il peut supprimer son propre signalement quel que soit son statut. Le directeur peut consulter tous les signalements, modifier uniquement leur statut et supprimer tout signalement après confirmation. Le directeur ne peut pas modifier le titre ni la description d’un Class Issue. Les autres comptes authentifiés peuvent consulter et commenter, sans droit de modification ou de suppression du signalement.
5.7.4. Suivi des signalements par le directeur
Le directeur peut consulter tous les signalements, les filtrer par classe et par statut, consulter les détails et les commentaires, et modifier leur statut. Les statuts possibles sont :
Statut	Signification
PENDING	Signalement publié, en attente de consultation
VIEWED	Signalement consulté par le directeur
IN_PROGRESS	Problème en cours de traitement
RESOLVED	Problème résolu

Le passage au statut VIEWED signifie uniquement que le directeur a consulté le signalement. Il ne signifie pas que le problème est résolu. Le système doit conserver la date de consultation (viewedAt) et l’identité du directeur ayant consulté le signalement (viewedBy).
5.7.5. Suppression d’un signalement
Le directeur peut supprimer tout signalement, quel que soit son auteur ou son statut, après confirmation. Le représentant auteur peut supprimer ses propres signalements quel que soit leur statut (ISS-06). Les données dépendantes (commentaires notamment) sont supprimées proprement afin d’éviter les références orphelines. Lorsque la suppression est effectuée par le directeur, une notification est ensuite créée pour tous les comptes (voir 5.8).
Statut dans le prototype : Création par un représentant de sa classe, consultation, commentaires, statuts, métadonnées VIEWED et suppression par le directeur fonctionnent sur Mock Data. Le workflow et la persistance backend restent à réaliser.

5.8. Notifications
La plateforme intègre des notifications internes persistantes dans l’application. Elles complètent l’exclusion des notifications en temps réel : les notifications push, les sockets et la livraison en temps réel restent hors périmètre.
5.8.1. Notifications de modération
Élément	Description
Déclencheur	Suppression réussie d’un événement ou d’un signalement par le directeur. Les notifications sont créées uniquement après la réussite effective de la suppression ; aucune notification n’est créée si la suppression échoue.
Destinataires	Chaque compte enregistré, tous rôles confondus.
Contenu du message	Le directeur a supprimé un événement ou un signalement ; titre exact de l’élément supprimé ; nom du directeur ; date et heure.
Conservation	Ces informations sont conservées sous forme d’instantané (snapshot) afin que la notification reste lisible après la suppression de l’élément ; elle ne dépend pas de la présence ultérieure de l’objet supprimé.
Confidentialité	Chaque notification est liée à un destinataire unique et n’est accessible qu’à lui. Un utilisateur ne peut lire ni modifier les notifications d’un autre.

5.8.2. Interface et comportement
Réf.	Exigence
NTF-01	La barre supérieure (Topbar) affiche le nombre de notifications non lues.
NTF-02	Le panneau ou la page des notifications permet de consulter les messages et de marquer une notification, ou toutes les notifications, comme lues.
NTF-03	Les notifications et leur état lu / non lu persistent après rechargement de la page ; l’état lu / non lu et le compteur de notifications non lues restent cohérents après actualisation.
NTF-04	L’interface des notifications est responsive et utilisable sur ordinateur comme sur mobile ; le panneau est correctement positionné et lisible en mode LTR comme en mode RTL, en thème clair comme en thème sombre.
NTF-05	Après une suppression confirmée, l’élément disparaît des vues, les compteurs sont recalculés et les notifications restent accessibles.
NTF-06	La suppression ou la modification d’un contenu ne produit pas de lien de notification cassé. Si la cible n’existe plus, la notification historique reste compréhensible et son lien est neutralisé ou traité proprement.

Statut dans le prototype : Les notifications sont une fonctionnalité frontend / simulation s’appuyant sur Mock Data et localStorage. Un système de notifications côté serveur reste à réaliser ; il n’y a ni backend, ni WebSockets, ni notifications push dans cette phase.

5.9. Mon activité (My Activity)
La page My Activity est une vue privée de consultation permettant à chaque utilisateur authentifié de consulter ses propres activités sur la plateforme. Elle affiche uniquement les activités du compte actuellement authentifié, selon son type de compte et sa désignation éventuelle.
Les données affichées doivent être filtrées exclusivement côté serveur pour l’utilisateur authentifié. Le périmètre comprend les activités effectivement réalisées par ce compte : publications qu’il a créées (si autorisé), commentaires ajoutés, réactions données, inscriptions/annulations d’événements, signalements créés lorsqu’il est représentant, ainsi que les actions pertinentes liées à son rôle. Les données privées d’un autre utilisateur ne doivent jamais être exposées. La vue est en lecture seule et ne constitue pas une entité de stockage distincte.
Réf.	Exigence
ACT-01	Chaque utilisateur authentifié peut consulter ses propres activités.
ACT-02	Les activités affichées sont filtrées selon l’utilisateur authentifié et selon son type de compte et sa désignation éventuelle.
ACT-03	Un utilisateur ne peut jamais consulter l’historique d’activité privé d’un autre utilisateur.
ACT-04	La page est avant tout une interface de consultation.
ACT-05	Chaque activité est correctement attribuée à son créateur.
ACT-06	La page est responsive, et reste lisible en LTR/RTL et dans les deux thèmes.
ACT-07	La désignation de représentant ajoute les activités correspondantes au périmètre de l’étudiant ; elle ne crée ni compte ni historique indépendant.

Les périmètres d’activités affichées sont les suivants :
Compte	Activités affichées
STUDENT ordinaire	Ses propres commentaires, réactions et inscriptions aux événements.
STUDENT avec désignation REPRESENTATIVE active	Les activités d’étudiant ci-dessus, ainsi que ses propres publications et les Class Issues relevant de sa classe assignée qu’il a créés.
ASSOCIATION	Ses propres publications, commentaires, réactions et événements.
DIRECTOR	Ses propres publications, commentaires et réactions.

Statut dans le prototype : Fonctionnalité frontend sur Mock Data. Un historique d’activité persistant et filtré côté serveur reste à réaliser.

5.10. Tableau de bord du directeur et gestion
Le directeur dispose d’un espace d’administration centralisé.
5.10.1. Statistiques générales
Le tableau de bord affiche notamment le nombre total :
Indicateur	Description
Étudiants	Nombre total d’étudiants
Associations	Nombre total d’associations
Publications	Nombre total de publications
Signalements en attente	Nombre de signalements au statut PENDING
Événements	Nombre total d’événements

Ces compteurs doivent rester cohérents avec les autres vues après chaque création ou suppression.
5.10.2. Gestion des étudiants (User management)
•	Consulter la liste des étudiants.
•	Rechercher un étudiant.
•	Consulter les informations de son compte.
•	Désactiver un compte.
•	Réactiver un compte.
Le directeur ne peut pas créer les comptes étudiants depuis le tableau de bord.
5.10.3. Gestion des associations (Association management)
La désactivation d’un compte ASSOCIATION bloque toute nouvelle connexion et révoque ses sessions actives. Toute session préexistante doit rester invalide, y compris après réactivation ; l’association doit alors se reconnecter. La désactivation préserve le profil, les publications, les événements, les commentaires, les inscriptions et l’historique. La réactivation permet une nouvelle authentification mais ne rétablit pas les anciennes sessions.
•	Créer un compte associatif.
•	Attribuer les identifiants de connexion à l’association.
•	Consulter la liste des associations.
•	Consulter et modifier les informations d’une association.
•	Réinitialiser explicitement son mot de passe.
•	Désactiver ou réactiver un compte associatif.
Les comptes ASSOCIATION sont exclusivement créés par le DIRECTOR depuis l’interface de gestion des associations. Le formulaire de création contient exactement les champs suivants :
Champ	Obligatoire	Règle
Association Name	Oui	Nom de l’association.
Email	Oui	Unique parmi tous les utilisateurs de la plateforme.
Password	Oui	Mot de passe temporaire fourni par le directeur.
Confirm Password	Oui	Identique au mot de passe.
Description	Non	Description publique de l’association.

Aucun champ Institution n’est demandé dans le périmètre MVP mono-établissement.
Réf.	Exigence
ASC-01	La création produit un compte User avec le rôle ASSOCIATION et un profil Association lié à ce compte par userId. Les deux enregistrements sont cohérents : aucune Association orpheline ni aucun User associatif sans profil lié ne doit être créé.
ASC-02	Le compte associatif est actif à sa création.
ASC-03	Le mot de passe fourni par le directeur est temporaire ; le compte reçoit l’indicateur mustChangePassword = true.
ASC-04	Lors de sa première connexion, l’Association est obligatoirement redirigée vers l’écran de changement de mot de passe et ne peut accéder aux pages protégées avant d’avoir terminé ce changement.
ASC-05	Après un changement réussi, l’utilisateur reste authentifié et est redirigé vers /feed. Il n’est ni déconnecté ni redirigé vers une route de tableau de bord inexistante.
ASC-06	Lors des connexions suivantes, si le changement obligatoire a été effectué, l’Association accède directement à /feed.
ASC-07	Le directeur peut modifier les informations de l’Association (nom, description) sans réinitialiser le mot de passe. Les champs de nouveau mot de passe et de confirmation peuvent rester vides lors d’une simple modification.
ASC-08	La réinitialisation du mot de passe est une action distincte et explicite. Lorsqu’un nouveau mot de passe est explicitement fourni par le directeur, il remplace le précédent et mustChangePassword repasse à true ; l’Association devra le changer à sa prochaine connexion.
ASC-09	Le mot de passe existant n’est jamais affiché dans le formulaire de modification.
ASC-10	La désactivation empêche la connexion sans supprimer le profil, les publications, les événements ni l’historique. La réactivation rétablit la possibilité de connexion.

Le parcours de première connexion d’une association se déroule selon les étapes suivantes :
Étape	Acteur	Description	Résultat
1	Directeur	Renseigne le formulaire de création du compte associatif.	User ASSOCIATION et profil Association créés de façon cohérente ; mustChangePassword = true.
2	Association	Se connecte via l’interface de connexion unique, sans sélecteur de rôle.	Compte identifié ; permissions du rôle ASSOCIATION appliquées.
3	Système	Constate mustChangePassword = true.	Redirection obligatoire vers l’écran de changement de mot de passe ; pages protégées inaccessibles.
4	Association	Saisit et confirme un nouveau mot de passe.	Mot de passe remplacé ; mustChangePassword = false ; session conservée.
5	Système	Redirige l’utilisateur authentifié.	Accès à /feed ; connexions suivantes directement vers /feed.

5.10.4. Gestion des représentants (Representative management)
•	Consulter les classes disponibles.
•	Désigner un étudiant comme représentant de sa classe.
•	Retirer la désignation d’un représentant.
•	Consulter les représentants de chaque classe.
Une classe ne peut pas avoir plus de trois représentants actifs simultanément. Cette limite doit être garantie de manière transactionnelle côté serveur dans la solution cible (voir 10.4).
5.10.5. Modération
•	Consulter les publications.
•	Supprimer les publications inappropriées.
•	Consulter les commentaires.
•	Supprimer les commentaires inappropriés.
5.10.6. Gestion des signalements
•	Consulter tous les signalements.
•	Filtrer les signalements par classe.
•	Filtrer les signalements par statut.
•	Consulter les détails et les commentaires.
•	Modifier le statut de traitement.
•	Supprimer un signalement (voir 5.7.5).
Statut dans le prototype : Tableau de bord et écrans de gestion fonctionnent sur Mock Data. Les services d’administration et la persistance restent à réaliser côté serveur.

5.11. Suppression et cohérence des données
5.11.1. Suppression définitive d’un compte Association
La suppression définitive d’une Association par le directeur est distincte de sa désactivation. Elle supprime de manière cohérente et transactionnelle le compte User associé et le profil Association, ses publications et événements, ainsi que les commentaires, réactions et inscriptions dépendant des contenus supprimés. Les notifications adressées au compte supprimé sont supprimées. Les notifications déjà adressées aux autres utilisateurs sont conservées sous forme de snapshots indépendants (texte, type et titre exact du contenu supprimé, auteur de l’action, date et heure) ; leurs liens vers les objets supprimés sont neutralisés ou gérés sans erreur. Les compteurs et relations doivent rester cohérents et aucune référence orpheline ne doit subsister. L’opération doit être protégée par autorisation Director et exécutée dans une transaction.
La désactivation, au contraire, conserve le profil, les contenus et l’historique et bloque l’accès conformément à 5.10.3.
Réf.	Exigence
SUP-01	Le directeur peut supprimer tout événement, même avec des inscriptions ; les inscriptions dépendantes sont supprimées avec lui.
SUP-02	Le directeur peut supprimer tout signalement, quels que soient son auteur et son statut, après confirmation.
SUP-03	Après suppression confirmée, les notifications sont créées, l’élément disparaît des vues et les compteurs (tableau de bord notamment) sont recalculés.
SUP-04	Une association ne supprime que ses propres événements et publications.
SUP-05	Les étudiants et les représentants ne suppriment pas le contenu d’autrui ; un représentant peut supprimer ses propres signalements (ISS-06).
SUP-06	La désactivation d’un compte ne supprime pas son historique de publications, de commentaires et d’événements.
SUP-07	Aucune référence orpheline ne doit subsister après une suppression.
SUP-08	Dans la solution cible, les suppressions d’événements, de signalements et de leurs dépendances sont transactionnelles ; les snapshots de notifications sont conservés indépendamment des entités supprimées.
SUP-09	La suppression définitive d’une Association par le directeur supprime transactionnellement son compte User et son profil, ses Posts et Events ainsi que les données dépendantes (Comments, Reactions, Registrations), sans référence orpheline.
SUP-10	Les notifications adressées au compte Association supprimé sont supprimées ; les notifications adressées aux autres utilisateurs restent lisibles grâce à des snapshots indépendants, avec liens neutralisés ou traités proprement.
SUP-11	La suppression définitive d’une Association est distincte de sa désactivation : la désactivation conserve profil, contenus et historique et révoque les sessions conformément aux règles d’administration.

6. Navigation, interface et responsive
6.1. Structure de l’interface
L’application s’organise autour des éléments suivants :
Élément	Rôle
Main layout	Structure commune des pages authentifiées (barre supérieure, navigation, zone de contenu).
Topbar	Barre supérieure de l’application, qui affiche notamment le nombre de notifications non lues.
Sidebar	Navigation latérale sur grand écran.
Navigation mobile	Navigation adaptée aux petits écrans.
Navigation par rôle	Les entrées de navigation affichées dépendent du rôle de l’utilisateur (Student, Representative, Association, Director).
Conteneurs de page responsives	Conteneurs de contenu qui s’adaptent à la largeur de l’écran, sans débordement horizontal.

6.2. Exigences de navigation
Réf.	Exigence
NAV-01	La navigation et la gestion des routes sont centralisées afin de garantir une définition unique des pages accessibles pour chaque rôle.
NAV-02	Les routes privées sont protégées : un utilisateur non authentifié est redirigé vers la connexion, et un utilisateur ne peut pas accéder aux pages d’un autre rôle.
NAV-03	Les entrées de navigation (Sidebar, navigation mobile) correspondent au rôle de l’utilisateur connecté.
NAV-04	La navigation reste stable lors d’un changement de langue, de direction (LTR/RTL) ou de thème.
NAV-05	Les champs de recherche restent utilisables et stables dans les trois langues.
NAV-06	La route Home de référence après authentification est /feed, pour les comptes STUDENT (y compris après inscription), ASSOCIATION (après changement de mot de passe obligatoire) et DIRECTOR. Aucune redirection vers une route inexistante n’est effectuée.

6.3. Responsive design
Réf.	Exigence
RSP-01	L’interface fonctionne sur ordinateur, tablette et smartphone.
RSP-02	Aucune page principale ne présente de débordement horizontal.
RSP-03	Les menus déroulants et popovers sont correctement positionnés sur toutes les tailles d’écran.
RSP-04	Les tableaux et les listes restent lisibles et utilisables sur petit écran.
RSP-05	Les images (publications, événements, profils) sont correctement affichées.
RSP-06	Les pages principales sont accessibles et faciles à utiliser sur tous les appareils.

7. Paramètres, langues et thèmes
7.1. Paramètres
Les préférences de langue et de thème doivent être persistées côté serveur pour les comptes authentifiés et restaurées lors de la connexion sur un autre appareil. Le prototype peut utiliser le stockage local temporairement, mais celui-ci ne constitue pas la source de vérité du backend.
L’application propose des paramètres d’affichage permettant de choisir la langue de l’interface et le thème (clair ou sombre).
7.2. Langues et direction du texte
Langue	Direction	Remarque
Français	LTR	Langue de référence de la documentation
Anglais	LTR	—
Arabe	RTL	Mise en page inversée

Réf.	Exigence
LOC-01	Les libellés et les messages de l’interface sont traduits correctement en français, en anglais et en arabe.
LOC-02	Le contenu généré par les utilisateurs (publications, commentaires, titres, descriptions) n’est pas traduit automatiquement.
LOC-03	La direction de la mise en page (LTR ou RTL) change avec la langue et s’applique à l’ensemble de l’interface.
LOC-04	Les dispositions RTL sont correctement prises en charge, y compris sur les écrans mobiles.
LOC-05	Les champs de recherche et la navigation restent stables d’une langue à l’autre.
LOC-06	Les menus déroulants et les popovers sont correctement positionnés en LTR comme en RTL.
LOC-07	Pour tout compte authentifié, la préférence de langue est persistée côté serveur et restaurée lors d’une connexion sur un autre appareil. Le stockage local du prototype ne constitue pas la source de vérité backend.

7.3. Thèmes
Réf.	Exigence
THM-01	L’application propose un thème clair et un thème sombre.
THM-02	Tous les éléments de l’interface restent visibles et lisibles dans les deux thèmes (texte, bordures, icônes, champs, cartes, menus).
THM-03	Les couleurs sémantiques des boutons (action principale, suppression, etc.) sont conservées dans les deux thèmes.
THM-04	Le bouton Like actif conserve son état bleu de style Facebook dans les deux thèmes, sans contaminer les autres boutons.
THM-05	Les bordures et séparateurs des cartes restent suffisamment marqués dans les deux thèmes.
THM-06	Pour tout compte authentifié, la préférence de thème (clair/sombre) est persistée côté serveur et restaurée lors d’une connexion sur un autre appareil. Le stockage local du prototype ne constitue pas la source de vérité backend.

Statut dans le prototype : les langues, la direction LTR/RTL et les thèmes sont implémentés dans le frontend. La persistance côté serveur des préférences des comptes authentifiés est une exigence confirmée du backend (voir 7.1) ; le stockage local reste temporaire dans le prototype.

8. Règles de gestion générales
Les règles de gestion sont appliquées de façon uniforme dans le frontend et, de manière autoritative, dans le backend. Elles incluent notamment : trois rôles de compte (STUDENT, ASSOCIATION, DIRECTOR), représentant comme désignation STUDENT active avec maximum trois par classe ; commentaires par tout compte authentifié sur Posts et Class Issues ; réponses associatives uniquement sur ses propres Posts, non imbriquées ; Posts des représentants visibles à l’échelle de la plateforme ; propriété des contenus ; intégrité des réactions et inscriptions ; gestion transactionnelle de la capacité événementielle ; profils publics limités ; notifications privées à instantané ; et suppression cohérente des données dépendantes.
Les règles suivantes doivent être respectées par la plateforme :
Réf.	Règle
RG-01	Chaque utilisateur possède un compte associé à un rôle (STUDENT, ASSOCIATION ou DIRECTOR). REPRESENTATIVE n’est pas un rôle mais une désignation active accordée à un compte STUDENT.
RG-02	Les étudiants peuvent s’inscrire librement ; l’inscription publique est réservée aux étudiants.
RG-03	Le rôle STUDENT est attribué automatiquement lors de l’inscription.
RG-04	Le directeur possède un compte préconfiguré.
RG-05	Les comptes associatifs sont créés par le directeur ; leur mot de passe initial est temporaire et doit être changé à la première connexion.
RG-06	Un utilisateur ne peut accéder qu’aux fonctionnalités autorisées par son rôle. Les autorisations sont vérifiées dans les services métier et les routes et, dans la solution cible, côté serveur pour chaque opération ; masquer un bouton ne suffit pas.
RG-07	Une association ne peut modifier ou supprimer que ses propres publications et événements.
RG-08	Un utilisateur ne peut avoir qu’une seule réaction active (LIKE ou DISLIKE) par publication.
RG-09	Un étudiant ne peut s’inscrire qu’une seule fois à un événement.
RG-10	Les inscriptions aux événements doivent respecter la capacité maximale et la date de l’événement.
RG-11	Seul le rôle STUDENT (représentants inclus) peut s’inscrire aux événements ; ASSOCIATION et DIRECTOR ne le peuvent pas.
RG-12	Seuls les représentants désignés peuvent créer des signalements, et uniquement pour leur classe assignée.
RG-13	Chaque classe peut avoir au maximum trois représentants actifs.
RG-14	Tous les comptes authentifiés (STUDENT, REPRESENTATIVE, ASSOCIATION et DIRECTOR) peuvent commenter les publications et les Class Issues, conformément aux règles de modération.
RG-15	Un utilisateur peut supprimer ses propres commentaires.
RG-16	Le directeur peut modérer tous les contenus.
RG-17	La désactivation d’un compte ne doit pas supprimer automatiquement son historique.
RG-18	Les changements de statut des signalements sont réservés au directeur.
RG-19	Un commentaire est rattaché à une seule cible : une publication ou un signalement.
RG-20	Une notification est liée à un seul destinataire et n’est accessible qu’à lui.
RG-21	La consultation d’un profil est en lecture seule et n’expose jamais de données d’authentification.
RG-22	Chaque contenu est attribué à son créateur.
RG-23	Tous les comptes authentifiés peuvent consulter les publications, les événements et les signalements, et réagir aux publications.
RG-24	Un représentant ne modifie ses propres signalements que tant qu’ils sont au statut PENDING ; il peut les supprimer quel que soit leur statut.
RG-25	Une adresse e-mail est unique parmi tous les comptes de la plateforme, quel que soit leur rôle.

9. Exigences non fonctionnelles
9.1. Sécurité
La plateforme doit garantir les éléments suivants. Ces exigences relèvent principalement du futur backend et ne sont pas réalisées par le prototype frontend.
Réf.	Exigence
SEC-01	Le hachage sécurisé des mots de passe côté serveur.
SEC-02	La protection des routes et des API.
SEC-03	La vérification des rôles et des permissions côté serveur pour chaque opération (rôle, propriété, désignation active, statut de compte, appartenance à une classe).
SEC-04	La validation des données envoyées par les utilisateurs.
SEC-05	La protection contre les injections SQL.
SEC-06	La limitation des accès non autorisés.
SEC-07	La validation des fichiers téléversés (type réel, contenu, formats et taille).
SEC-08	La sécurisation des sessions ou des jetons d’authentification.
SEC-09	La non-exposition des données d’authentification et des données sensibles dans les profils publics.
SEC-10	Les identifiants d’acteur, les rôles et les permissions ne sont jamais acceptés comme preuve depuis le client ; le backend déduit l’identité de la session ou du jeton validé.
SEC-11	Les mots de passe temporaires ne sont pas conservés en clair dans le backend et ne sont jamais exposés dans les réponses d’API.

Rappel : Dans le prototype, le localStorage, les contrôles de rôle du frontend et les route guards React ne constituent pas des mécanismes de sécurité.

9.2. Ergonomie et expérience utilisateur
L’interface doit être :
•	Simple et intuitive.
•	Moderne et professionnelle.
•	Facile à utiliser.
•	Adaptée aux étudiants et aux administrateurs.
•	Responsive sur ordinateur, tablette et smartphone.
•	Accessible, avec une gestion explicite des états de chargement, d’erreur et de liste vide, et une validation claire des formulaires.
9.3. Performance
La plateforme doit offrir :
•	Un chargement rapide des pages.
•	Une gestion optimisée des images.
•	Des requêtes efficaces vers la base de données (solution cible).
•	Une navigation fluide.
9.4. Maintenabilité
Le code doit être organisé de manière modulaire afin de faciliter les corrections, les évolutions et l’ajout de nouvelles fonctionnalités. Dans le frontend, cette exigence se traduit par l’organisation par fonctionnalités, les composants réutilisables et la couche de services décrits au chapitre 10.
9.5. Internationalisation et thèmes
Les exigences de localisation (français, anglais, arabe), de direction du texte (LTR/RTL) et de thèmes (clair, sombre) sont détaillées au chapitre 7.
10. Architecture technique et technologies
Ce chapitre distingue l’architecture du prototype frontend actuel, déjà réalisée, de l’architecture backend cible définitivement retenue pour le MVP. Les technologies ne sont plus des options à arbitrer : Laravel (PHP), PostgreSQL, Eloquent ORM et Laravel Sanctum constituent la stack officielle.
10.1. Frontend (réalisé)
Technologie	Usage
React	Création des interfaces utilisateur
Vite	Environnement de développement et construction du projet
JavaScript	Langage de développement du frontend
React Router	Gestion de la navigation et des routes
Tailwind CSS	Conception et mise en forme des interfaces

10.2. Architecture du frontend
Le frontend suit les principes d’architecture suivants :
Décision d’architecture	Objectif
Organisation par fonctionnalités (feature-based)	Regrouper le code d’un même domaine (posts, événements, signalements...) pour faciliter la compréhension, la maintenance et le travail en équipe.
Composants d’interface réutilisables	Garantir la cohérence visuelle et éviter la duplication de code.
Mock Data centralisées	Disposer d’une source de données unique et cohérente pour toute l’application ; éviter une seconde base simulée et la duplication de logique.
Couche de services	Séparer les opérations métier (règles, permissions, calculs) des composants d’interface.
Méthodes de service asynchrones	Faciliter le remplacement futur des Mock Data par de vrais appels d’API sans réécrire l’interface.
Persistance locale (localStorage)	Conserver l’état entre les rechargements dans le prototype actuel uniquement.
Navigation et routes centralisées	Définir en un seul endroit les pages, leurs rôles autorisés et la navigation correspondante.
Routes protégées et contrôle des rôles côté frontend	Guider l’utilisateur selon son rôle et appliquer les règles dans le prototype ; ne remplace pas l’autorisation côté serveur.
Résolution des profils par identifiant	Les composants résolvent le profil (nom, avatarUrl) le plus récent à partir de l’identifiant User, sans copies figées.

10.3. Architecture cible
La solution complète suivra une architecture Client-Serveur. Le frontend communiquera avec le backend via des API sécurisées. Le backend sera responsable de la logique métier, de l’authentification, de la vérification des autorisations et de l’accès aux données. Le stockage des images sera géré par un service adapté.
 
Figure 1 — Architecture cible Client-Serveur (solution à réaliser)
10.4. Exigences de préparation à l’intégration du backend
Les exigences suivantes s’imposent à l’implémentation du backend Laravel retenu. Elles ne sont pas réalisées dans le prototype frontend.
Réf.	Exigence
BKD-01	Les règles de rôle, de propriété, de désignation active, de statut de compte et d’appartenance à une classe sont vérifiées côté serveur pour chaque opération ; les contrôles React et les route guards ne constituent pas une frontière de sécurité.
BKD-02	La création d’une Association et de son User lié est atomique. La réinitialisation de mot de passe met à jour le compte et l’indicateur mustChangePassword dans une opération cohérente.
BKD-03	La limite de trois représentants actifs par classe est garantie de manière transactionnelle côté base de données / service backend afin d’éviter les affectations concurrentes qui dépasseraient la limite.
BKD-04	Les réactions sont uniques par couple userId / postId. Les inscriptions sont uniques par couple studentId / eventId et respectent la capacité maximale même en cas de requêtes concurrentes.
BKD-05	Les suppressions d’événements, de signalements et de leurs dépendances sont transactionnelles. Les snapshots de notifications sont conservés indépendamment des entités supprimées.
BKD-06	Les mots de passe sont hachés côté serveur. Les mots de passe temporaires ne sont pas conservés en clair dans le backend ni exposés dans les réponses d’API.
BKD-07	Les images sont téléversées vers un stockage approprié avec validation serveur du type réel, du contenu et de la taille ; le localStorage et les data URL du prototype ne constituent pas un stockage de production.
BKD-08	Les identifiants d’acteur, les rôles et les permissions ne sont jamais acceptés comme preuve depuis le client. Le backend déduit l’identité de la session ou du jeton validé.

10.5. Backend retenu : Laravel (PHP)
Laravel est le framework backend officiellement retenu pour développer l’API REST et implémenter la logique métier de NEXUS. Aucune alternative Node.js/Express, Supabase ou autre framework n’est retenue dans le périmètre du présent Cahier des Charges.
Langage et framework : PHP avec Laravel. ORM : Laravel Eloquent. Base relationnelle : PostgreSQL. Authentification SPA : Laravel Sanctum, avec session et cookies Secure, HttpOnly, protection CSRF et HTTPS en production. API : REST versionnée sous /api/v1.
Organisation backend : Routes API versionnées, Controllers dédiés et minces, Form Requests pour validation, Laravel Policies et middleware pour autorisation, Models Eloquent pour persistance et relations, API Resources pour la sérialisation des réponses. Services métier ciblés sont utilisés pour les opérations multi-étapes ou transactionnelles complexes, sans créer une couche de services systématique inutile.
La logique métier, les permissions, la validation, les règles de propriété, les limites de capacité et les contrôles d’état sont appliqués côté serveur. Les contrôles de l’interface React ne constituent jamais une mesure de sécurité.
La limitation de débit (rate limiting) est configurable et s’applique au minimum à la connexion, à l’inscription et aux opérations de création de Comments, Posts, Class Issues et Events. Les limites sont appliquées selon l’utilisateur et/ou l’adresse IP ; le dépassement retourne HTTP 429 avec une réponse standardisée.
Laravel/Monolog journalise les erreurs techniques et exceptions importantes. En production, les réponses exposent des messages génériques et sûrs, sans stack trace, détail SQL ni information interne. Les mots de passe, cookies de session, jetons CSRF et secrets ne doivent jamais apparaître dans les logs.
Les endpoints de profil public ne retournent que les champs explicitement autorisés (nom, avatar, classe/désignation si applicable). L’adresse e-mail et le numéro de téléphone restent privés ; le backend ne retourne jamais l’objet User complet dans une réponse de profil public.
La configuration et les secrets sont fournis par l’environnement (.env) et ne sont jamais versionnés. CORS est limité aux origines frontend autorisées et configuré avec les credentials nécessaires à Sanctum. Les erreurs techniques sont journalisées via Laravel/Monolog ; les réponses de production restent génériques et ne révèlent pas les traces, secrets ni détails internes.
Les migrations Laravel définissent le schéma PostgreSQL, les clés étrangères, les contraintes d’unicité et les index utiles. Les seeders servent à créer les données initiales de développement et de test. Les opérations sensibles multi-entités sont exécutées dans des transactions, avec verrouillage lorsque nécessaire pour prévenir les courses concurrentes.
Les routes backend sont documentées dans OpenAPI/Swagger : méthode, URI, authentification, autorisations, paramètres, payloads, validations, réponses, erreurs, statuts HTTP et pagination. La documentation est maintenue en cohérence avec le code.
10.6. Base de données : PostgreSQL
PostgreSQL est le système de gestion de base de données relationnelle officiellement retenu. Les données métier sont persistées via Laravel Eloquent et des migrations versionnées. Les relations, clés étrangères, contraintes d’unicité et index doivent garantir l’intégrité. Le localStorage du prototype est temporaire et ne remplace pas la base de données backend.
Dans le prototype actuel, le localStorage joue ce rôle de manière provisoire. Il n’est pas une base de données sécurisée et ne doit pas être utilisé comme mécanisme d’autorisation. Une base de données réelle et des migrations sont à mettre en place avec le backend.
10.7. Stockage des images
Les images des publications, événements et profils sont stockées localement dans l’environnement de développement. En production, le stockage cible est un service compatible S3. PostgreSQL conserve les métadonnées et références nécessaires. Le serveur valide le type réel, le contenu décodable et la taille du fichier avant stockage ; les extensions seules ne suffisent pas. Formats autorisés : JPEG/JPG, PNG et WebP, selon les limites définies par les formulaires.
Dans le prototype, la gestion des images se limite au traitement et à l’aperçu côté frontend ; aucun stockage permanent ni téléversement réel n’est réalisé.
10.8. API REST, versionnement, pagination et format des réponses
Toutes les routes MVP sont exposées sous le préfixe /api/v1. Les endpoints privés utilisent l’authentification Sanctum et les autorisations serveur appropriées. Les listes utilisent une pagination cohérente : Posts 10 éléments/page, Comments 20, Class Issues 10 et Events 10, avec paramètres page et per_page, métadonnées de pagination et conservation des filtres lors du chargement suivant.
Réponse de succès standard : { success: true, message, data, meta }. Réponse d’erreur standard : { success: false, message, errors }. Les codes HTTP doivent refléter le résultat (validation, authentification, autorisation, ressource absente, conflit, limitation de débit, erreur serveur). Les messages en production ne divulguent pas d’informations internes.
10.9. Documentation OpenAPI / Swagger
Chaque endpoint doit être documenté et testable dans OpenAPI/Swagger. La documentation décrit les schémas, champs obligatoires et facultatifs, limites, règles de validation, permissions par rôle et ownership, cookies Sanctum/CSRF, pagination, exemples de réponses et erreurs HTTP. Toute évolution d’API doit entraîner une mise à jour de la documentation.
11. Modèle de données préliminaire
Le modèle de données est conçu autour des entités suivantes. Il sera précisé lors de la conception de la base de données (MCD/MLD) et du schéma de persistance, notamment pour les relations, les contraintes d’intégrité et les clés étrangères.
11.1. User
Représente les comptes des étudiants, des associations et du directeur, dans une architecture de compte unifiée (voir 11.3).
Attribut	Remarque
id	Identifiant unique
fullName	Nom complet
email	Adresse e-mail, unique parmi tous les comptes
password	Stocké haché ; jamais exposé dans les profils publics ni dans les réponses d’API
role	STUDENT, ASSOCIATION ou DIRECTOR
classId	Classe de l’étudiant (comptes STUDENT) ; obligatoire pour un étudiant
avatarUrl	URL de la photo de profil (facultatif) ; source de vérité de la photo
isActive	Compte actif ou désactivé
mustChangePassword	Indicateur de changement de mot de passe obligatoire (vrai pour un compte associatif nouvellement créé ou dont le mot de passe a été réinitialisé)
createdAt / updatedAt	Dates de création et de mise à jour

11.2. Class
Représente les groupes ou classes de l’établissement. Chaque étudiant appartient à une classe ; une classe peut contenir plusieurs étudiants et plusieurs représentants.
Attribut	Remarque
id	Identifiant unique
name	Exemple : DEV201
createdAt	Date de création

11.3. Association
Représente les associations étudiantes. Le directeur crée et gère les comptes des associations. Le compte possède le rôle ASSOCIATION et est lié à un profil Association contenant notamment le nom et la description. L’e-mail et le mot de passe sont portés par le compte User, dans l’architecture de compte unifiée. La création du User et du profil Association est atomique : aucun profil orphelin ni aucun User associatif sans profil.
Attribut	Remarque
id	Identifiant unique
name	Nom de l’association
description	Description publique (facultative)
userId	Compte User lié (relation un-à-un)
isActive	Compte actif ou désactivé (porté par le compte lié)
createdAt	Date de création

11.4. Representative
Représente la désignation d’un étudiant comme représentant d’une classe. Une classe ne peut pas avoir plus de trois représentants actifs.
Attribut	Remarque
id	Identifiant unique
studentId	Étudiant désigné
classId	Classe représentée
assignedAt	Date de désignation
isActive	Désignation active ou retirée

11.5. Post
Représente une publication créée par une association, le directeur ou un représentant actif.
Attribut	Remarque
id	Identifiant unique
content	Texte de la publication
imageUrl	Facultatif
authorId	Référence vers l’auteur (User)
createdAt / updatedAt	Dates de création et de mise à jour

11.6. Reaction
Représente la réaction d’un utilisateur à une publication. Une contrainte d’unicité sur le couple (userId, postId) doit empêcher plusieurs réactions actives du même utilisateur sur une même publication.
Attribut	Remarque
id	Identifiant unique
userId	Utilisateur ayant réagi (tous rôles)
postId	Publication concernée
type	LIKE ou DISLIKE
createdAt	Date de création

11.7. Event
Représente un événement organisé par une association.
Attribut	Remarque
id	Identifiant unique
title, description	Titre et présentation
imageUrl	Facultatif
date, startTime, endTime	endTime facultatif
location	Lieu
maxParticipants	Facultatif
associationId	Association organisatrice
createdAt / updatedAt	Dates de création et de mise à jour
phone	Numéro de téléphone de contact, obligatoire.
message	Message complémentaire, facultatif.

11.8. EventRegistration
Représente l’inscription d’un étudiant à un événement. Une contrainte d’unicité sur le couple (studentId, eventId) doit empêcher les inscriptions en double. Les inscriptions sont supprimées avec l’événement.
Attribut	Remarque
id	Identifiant unique
studentId	Étudiant inscrit
eventId	Événement concerné
registeredAt	Date d’inscription

11.9. ClassIssue
Représente un problème signalé par un représentant.
Attribut	Remarque
id	Identifiant unique
title, description	Titre et explication
classId	Classe concernée (classe assignée au représentant)
representativeId	Représentant auteur
status	PENDING, VIEWED, IN_PROGRESS ou RESOLVED
viewedAt	Date de consultation par le directeur
viewedBy	Directeur ayant consulté le signalement
createdAt / updatedAt	Dates de création et de mise à jour

11.10. Comment
Représente un commentaire ajouté sur une publication ou un signalement. Chaque commentaire est rattaché à une seule cible. Une réponse d’association est un commentaire simple rattaché à la même publication.
Attribut	Remarque
id	Identifiant unique
content	Texte du commentaire
userId	Auteur
postId	Facultatif
classIssueId	Facultatif ; exactement l’un des deux champs postId / classIssueId est renseigné
createdAt / updatedAt	Dates de création et de mise à jour

11.11. Notification
Représente une notification interne liée à un destinataire unique. Les attributs ci-dessous découlent des exigences du paragraphe 5.8 et seront précisés lors de la conception détaillée.
Attribut	Remarque
id	Identifiant unique
recipientId	Destinataire (User)
message	Texte conservé en instantané (type d’élément supprimé, titre exact, nom du directeur, date et heure)
isRead	État lu / non lu
createdAt	Date de création

11.12. Relations principales et contraintes d’intégrité
Entité source	Relation	Entité cible	Contrainte
Class	1 — N	User (étudiants)	Chaque étudiant appartient à une classe existante.
User (ASSOCIATION)	1 — 1	Association	Lien par userId ; création atomique.
User (STUDENT)	1 — N	Representative	Désignation active ; au plus trois actives par classe.
Class	1 — N	Representative, ClassIssue	Un signalement concerne la classe assignée du représentant.
User	1 — N	Post	authorId ; chaque publication est attribuée à son créateur.
Post, User	N — N via Reaction	—	Unicité du couple (userId, postId).
Association	1 — N	Event	associationId ; une association gère ses propres événements.
Event, User (STUDENT)	N — N via EventRegistration	—	Unicité du couple (studentId, eventId) ; suppression en cascade avec l’événement.
Post ou ClassIssue	1 — N	Comment	Exactement une cible par commentaire.
User	1 — N	Notification	recipientId ; accès réservé au destinataire.

La page My Activity s’appuie sur les données existantes (publications, commentaires, réactions, inscriptions, signalements...) ; aucune entité dédiée n’est arrêtée à ce stade. Le modèle final sera précisé lors de la conception de la base de données (MCD/MLD).
12. Contraintes et limitations
12.1. Périmètre institutionnel
Le projet est limité à un seul établissement.
12.2. Vérification des étudiants
L’inscription publique ne garantit pas automatiquement que chaque utilisateur est réellement inscrit dans l’établissement. Cette limitation est acceptée dans le cadre du Mini MVP pilote. Il faudra éviter de stocker des informations personnelles sensibles qui ne sont pas nécessaires au fonctionnement de la plateforme.
12.3. Gestion des images
Les images devront respecter des formats autorisés (JPEG, JPG, PNG ou WebP) et une taille maximale définie. Dans la solution cible, le serveur devra vérifier les fichiers reçus (type réel, contenu et taille) avant leur stockage. Dans le prototype, seul un traitement et un aperçu côté frontend sont réalisés.
12.4. Gestion des données
Les données doivent être conservées de manière cohérente. La désactivation des comptes ne doit pas entraîner la perte de l’historique des publications, commentaires et événements.
12.5. Limites du prototype
Les limites liées à l’usage de Mock Data et du localStorage (absence de sécurité, de persistance fiable et d’autorisation serveur) sont décrites au paragraphe 3.4.
13. Planification prévisionnelle
Le développement peut être organisé selon les étapes suivantes :
Phase	Description
Phase 1	Analyse des besoins et conception
Phase 2	Conception de la base de données
Phase 3	Développement du frontend
Phase 4	Développement du backend et des API
Phase 5	Intégration frontend/backend
Phase 6	Tests fonctionnels et sécurité
Phase 7	Correction des erreurs et optimisation
Phase 8	Déploiement et mise en service

La durée de chaque phase sera déterminée en fonction des ressources et de l’organisation de l’équipe.
Le développement du frontend sur Mock Data centralisées (phase 3) précède le backend ; il ne doit pas donner lieu à une seconde base simulée ni à une duplication de la logique métier. Le backend et l’intégration (phases 4 et 5) restent à réaliser.
14. Tests et qualité
Ce chapitre décrit la stratégie d’assurance qualité et les procédures de vérification attendues. Il exprime des exigences de qualité : il ne rapporte aucun résultat de test et n’affirme pas que tous les écrans et parcours ont été validés. Les résultats effectifs seront consignés séparément lors de l’exécution des vérifications.
14.1. Niveaux de vérification
Niveau	Portée	Modalité
Tests unitaires	Fonctions utilitaires et règles métier isolées (calculs de compteurs, validation, règles de capacité, etc.).	Automatisé
Tests de composants	Composants d’interface : rendu, interactions, états de chargement, d’erreur et de liste vide.	Automatisé
Tests de services	Couche de services : règles métier, permissions, persistance locale, cohérence des données après création et suppression.	Automatisé
Tests de routage et d’autorisation	Routes protégées, redirections, accès refusé aux pages d’un autre rôle.	Automatisé et manuel
Tests de parcours par rôle	Scénarios complets pour Student, Representative, Association et Director.	Automatisé et manuel
Vérifications responsive	Rendu et utilisabilité sur ordinateur, tablette et smartphone ; absence de débordement horizontal.	Manuel dans un navigateur réel
Vérifications des thèmes	Lisibilité et cohérence en thème clair et en thème sombre.	Manuel dans un navigateur réel
Vérifications de localisation	Libellés et messages en français, anglais et arabe ; contenu utilisateur non traduit.	Manuel (et automatisé si possible)
Vérifications LTR / RTL	Mise en page, menus déroulants et popovers, navigation mobile en LTR et en RTL.	Manuel dans un navigateur réel
Analyse statique (linting)	Respect des règles ESLint sur l’ensemble du code.	Automatisé
Vérification du build de production	Le projet se construit sans erreur pour la production.	Automatisé

14.2. Scénarios à couvrir
•	Permissions par rôle : un étudiant ordinaire ne peut pas créer de publication ni de signalement ; ASSOCIATION et DIRECTOR ne peuvent pas s’inscrire aux événements.
•	Inscription d’un étudiant : classe obligatoire et existante, e-mail unique parmi tous les comptes, authentification automatique et redirection vers /feed sans retour par Login.
•	Connexion unique sans sélecteur de rôle ; absence d’inscription publique de directeur ; session cohérente après actualisation.
•	Compte associatif : formulaire sans champ Institution, confirmation du mot de passe, création cohérente User + Association, mustChangePassword, redirection forcée au premier login, accès à /feed après changement, modification sans réinitialisation du mot de passe, réinitialisation explicite, désactivation et réactivation.
•	Réactions : ajout, changement, retrait, pour les quatre types de comptes ; listes Like et Dislike ; unicité de la réaction active.
•	Commentaires : ajout, affichage du nom et de la photo, lien vers le profil, suppression par l’auteur et par le directeur ; réponse simple d’une association sur ses propres publications ; cible unique.
•	Création de signalement par un représentant uniquement pour sa classe assignée ; consultation par les quatre types de comptes ; modification limitée au statut PENDING ; suppression par l’auteur quel que soit le statut ; statuts et métadonnées VIEWED (viewedAt, viewedBy).
•	Suppression par le directeur d’un événement ou d’un signalement : suppression des données dépendantes, recalcul des compteurs, notifications pour tous les comptes.
•	Notifications : destinataires, lecture individuelle et globale, persistance après rechargement, lisibilité après suppression, absence de lien cassé.
•	Profils : ouverture en lecture seule, absence de données d’authentification ; cohérence de l’avatar après modification et retour à l’avatar précédent en cas d’échec d’enregistrement.
•	My Activity : filtrage selon l’utilisateur, son type de compte et sa désignation éventuelle ; impossibilité de consulter l’activité d’un autre.
•	États de chargement, d’erreur et de liste vide ; validation des formulaires ; accessibilité de base.
14.3. Exigences d’exécution
Réf.	Exigence
QUA-01	Avant toute livraison, la suite de tests complète, l’analyse ESLint et le build de production doivent être exécutés.
QUA-02	Des vérifications dans un navigateur réel sont réalisées pour les aspects visuels (responsive, thèmes, LTR/RTL, positionnement des popovers).
QUA-03	Les tests manuels et les tests automatisés sont clairement distingués dans tout compte rendu.
QUA-04	Aucun résultat de test n’est déclaré sans exécution effective.
QUA-05	Lors de l’intégration du backend, les tests de sécurité et d’autorisation côté serveur s’ajoutent à cette stratégie (phase 6 de la planification).

14.4. Traçabilité et interprétation des résultats de test
Chaque test doit référencer une exigence ou décision correspondante (ID d’acceptation, règle RG ou DEC). Les statuts autorisés sont PASS, FAIL, NOT TESTED et BACKEND REQUIRED. Les tests Unit couvrent les règles isolées ; Feature/API couvrent les routes, validation, auth et permissions ; tests PostgreSQL vérifient contraintes et relations ; tests d’intégration vérifient les flux complets ; tests de concurrence couvrent la capacité d’événements et la limite des trois représentants. Les résultats ne doivent jamais être déclarés PASS sans exécution réelle et preuve appropriée.
Les exigences du présent document doivent être transformées en tests de services, composants, routage et parcours complets. Chaque test identifie la règle couverte (par sa référence) et distingue clairement l’un des quatre statuts suivants :
Statut	Signification
PASS	Le test ou parcours a été exécuté et le résultat observé correspond à la règle.
FAIL	Le test a été exécuté et un comportement contraire à la règle a été observé.
NOT TESTED	Aucun test ou parcours effectif ne fournit encore de preuve.
BACKEND REQUIRED	La règle ne peut pas être garantie par le prototype frontend et doit être vérifiée côté serveur.

Un test unitaire réussi ne constitue pas une preuve de vérification visuelle dans un navigateur réel. Un parcours navigateur sur Mock Data ne constitue pas une preuve de sécurité ou de persistance backend.
15. Critères de validation et tests d’acceptation
Le projet sera considéré comme fonctionnel lorsque les conditions suivantes seront respectées. Les critères d’acceptation détaillés et leur traçabilité doivent être conservés et exécutés selon les statuts définis au chapitre 14. Les critères qui portent sur la sécurité serveur, la persistance ou la concurrence relèvent du statut BACKEND REQUIRED (voir 14.4) tant que le backend n’est pas réalisé.
15.1. Authentification et comptes
Réf.	Critère d’acceptation
AUT-01	Un étudiant peut créer un compte avec son nom complet, sa classe (choisie parmi les classes existantes), son adresse e-mail et son mot de passe.
AUT-02	Le système refuse une adresse e-mail déjà utilisée par un compte quelconque de la plateforme.
AUT-03	Le rôle STUDENT est attribué automatiquement et ne peut pas être choisi à l’inscription.
AUT-04	Un utilisateur peut se connecter et se déconnecter.
AUT-05	Un utilisateur ne peut pas accéder aux fonctionnalités d’un autre rôle.
AUT-06	Après une inscription réussie, l’étudiant est authentifié automatiquement et redirigé vers /feed, sans repasser par la page de connexion.
AUT-07	Une seule interface de connexion est proposée, sans sélecteur de rôle, pour STUDENT, ASSOCIATION et DIRECTOR.
AUT-08	Aucune inscription publique de directeur ou d’association n’est possible.
AUT-09	À sa première connexion, une Association est redirigée vers le changement de mot de passe obligatoire et ne peut pas accéder aux pages protégées avant de l’avoir effectué.
AUT-10	Après le changement obligatoire, l’Association reste authentifiée et arrive sur /feed ; aux connexions suivantes, elle accède directement à /feed.
AUT-11	Un compte désactivé ne peut pas se connecter ; sa réactivation rétablit la connexion.
AUT-12	La création du compte étudiant et le changement de mot de passe appliquent une longueur minimale de 8 caractères. Le backend hache le mot de passe avec Hash::make ; aucun mot de passe n’est journalisé ni renvoyé dans une réponse API.
AUT-13	Lors d’un changement de mot de passe, le nouveau mot de passe doit être différent du mot de passe actuel et sa confirmation doit correspondre. Aucune règle de complexité supplémentaire (caractères spéciaux obligatoires, etc.) n’est imposée.

15.2. Publications, réactions et commentaires
Réf.	Critère d’acceptation
PUB-01	Une association peut créer une publication et y ajouter une image.
PUB-02	Le directeur et un représentant peuvent créer une publication ; un étudiant ordinaire ne le peut pas.
PUB-03	Tous les rôles authentifiés peuvent consulter les publications.
PUB-04	Les quatre types de comptes peuvent réagir (LIKE / DISLIKE), modifier ou retirer leur réaction ; les compteurs sont recalculés.
PUB-05	Un utilisateur peut ouvrir les listes des Likes et des Dislikes, dont chaque entrée affiche le nom et la photo et ouvre le profil en lecture seule.
PUB-06	Les utilisateurs peuvent commenter les publications ; les commentaires affichent le nom et la photo de leur auteur.
PUB-07	Le directeur peut modérer les publications et les commentaires.
PUB-08	Le bouton Like actif est bleu dans les deux thèmes sans affecter le style des autres boutons.
PUB-09	Une association peut répondre (réponse simple, non imbriquée) aux commentaires de ses propres publications uniquement.
PUB-10	Une association ne peut modifier ou supprimer que ses propres publications.
PUB-11	Un commentaire est rattaché à exactement une cible (publication ou signalement).

15.3. Profils et activité
Réf.	Critère d’acceptation
PRO-01	Un clic sur un nom ou une photo ouvre le profil du bon utilisateur, en lecture seule.
PRO-02	Aucun profil ne révèle de données d’authentification.
PRO-03	La photo de profil est cohérente dans les publications, commentaires, réactions, listes de réactions, recherches, listes de classes et profils publics.
PRO-04	La page My Activity n’affiche que les activités de l’utilisateur connecté, selon son type de compte et sa désignation éventuelle (voir 5.9).
PRO-05	Si l’enregistrement d’une nouvelle photo échoue, l’aperçu est abandonné et l’avatar précédent reste affiché.
PRO-06	Aucun utilisateur ne peut consulter la page My Activity d’un autre utilisateur.

15.4. Événements
Réf.	Critère d’acceptation
EVE-01	Une association peut créer un événement et y ajouter une affiche.
EVE-02	Les utilisateurs peuvent consulter les événements.
EVE-03	Les étudiants et les représentants peuvent s’inscrire et annuler leur inscription ; ASSOCIATION et DIRECTOR ne le peuvent pas.
EVE-04	Le système empêche les inscriptions en double.
EVE-05	Le système respecte la capacité maximale lorsqu’elle est définie, et refuse l’inscription après la date de l’événement.
EVE-06	L’association peut consulter les participants de ses propres événements, et uniquement des siens.
EVE-07	Le nombre de participants est cohérent entre la liste, le détail et le tableau de bord.
EVE-08	Le directeur peut supprimer un événement comportant des inscriptions ; les inscriptions dépendantes sont supprimées proprement.
EVE-09	La modification d’un événement après des inscriptions conserve les inscriptions existantes. Le système refuse de réduire maxParticipants sous le nombre actuel d’inscrits ; après la date de l’événement, aucune nouvelle inscription n’est autorisée, mais l’événement et son historique restent consultables.
EVE-10	Le formulaire de création d’événement exige un numéro de téléphone et accepte un message facultatif.

15.5. Représentants et signalements
Réf.	Critère d’acceptation
SIG-01	Le directeur peut désigner un étudiant comme représentant.
SIG-02	Le système empêche de dépasser trois représentants actifs par classe.
SIG-03	Un étudiant non désigné ne peut pas publier de signalement.
SIG-04	Un représentant peut publier un signalement pour sa classe assignée, et uniquement pour elle.
SIG-05	Tous les comptes authentifiés (STUDENT, REPRESENTATIVE, ASSOCIATION et DIRECTOR) peuvent commenter les Class Issues.
SIG-06	Le directeur peut modifier le statut d’un signalement ; le système distingue clairement les statuts VIEWED, IN_PROGRESS et RESOLVED, et conserve viewedAt et viewedBy.
SIG-07	Le directeur peut supprimer un signalement ou un événement après confirmation.
SIG-08	Les quatre types de comptes peuvent consulter les signalements, sans pouvoir les créer, les modifier ou en changer le statut du seul fait de cette consultation.
SIG-09	Un représentant peut modifier son propre signalement uniquement tant qu’il est au statut PENDING ; après changement de statut, la modification est refusée.
SIG-10	Un représentant peut supprimer ses propres signalements quel que soit leur statut.

15.6. Notifications
Réf.	Critère d’acceptation
NOT-01	Une suppression réussie d’un événement ou d’un signalement par le directeur crée une notification pour chaque compte.
NOT-02	Aucune notification n’est créée si la suppression échoue.
NOT-03	Le Topbar affiche le nombre de notifications non lues ; l’utilisateur peut marquer une notification ou toutes les notifications comme lues.
NOT-04	Un utilisateur ne peut pas lire les notifications d’un autre.
NOT-05	L’état lu / non lu et le compteur de notifications non lues persistent et restent cohérents après rechargement.
NOT-06	L’interface des notifications est utilisable sur ordinateur et sur mobile.
NOT-07	Une notification reste lisible après la suppression de l’élément concerné et ne produit aucun lien cassé.

15.7. Administration
Réf.	Critère d’acceptation
ADM-01	Le directeur peut consulter les étudiants, désactiver et réactiver un compte étudiant.
ADM-02	Le directeur peut créer et gérer les comptes associatifs.
ADM-03	Le directeur peut consulter et gérer les signalements.
ADM-04	Le tableau de bord affiche les statistiques principales : étudiants, associations, publications, signalements en attente, événements.
ADM-05	Le formulaire de création d’une association contient exactement : Association Name, Email, Password, Confirm Password et Description (facultative), sans champ Institution ; l’e-mail est unique et la confirmation identique au mot de passe.
ADM-06	La création d’une association produit un User ASSOCIATION actif avec mustChangePassword = true et un profil Association lié ; aucun enregistrement orphelin n’est créé.
ADM-07	Le directeur peut modifier le nom et la description d’une association sans réinitialiser son mot de passe ; le mot de passe existant n’est jamais affiché.
ADM-08	La réinitialisation du mot de passe est une action explicite qui remplace le mot de passe et repositionne mustChangePassword à true.
ADM-09	La désactivation d’un compte associatif empêche la connexion sans supprimer ses données ; la réactivation la rétablit.
ADM-10	Après désactivation d’un compte Association, toute session active est révoquée. Les anciennes sessions restent invalides après réactivation ; l’Association doit effectuer une nouvelle connexion. La réactivation ne rétablit pas les sessions précédentes.
ADM-11	La suppression d’un compte Association supprime le compte User lié, le profil Association, ses publications et événements, ainsi que les commentaires, réactions et inscriptions dépendants ; les compteurs et l’intégrité des données restent cohérents.
ADM-12	Les notifications destinées au compte Association supprimé sont supprimées. Les notifications adressées aux autres comptes sont conservées avec un snapshot de contenu et un lien neutralisé si la cible a été supprimée.
ADM-13	La suppression d’un compte Association est exécutée de manière transactionnelle ; en cas d’échec, aucune suppression partielle ni donnée orpheline ne subsiste.

15.8. Interface, langues et thèmes
Réf.	Critère d’acceptation
INT-01	L’application fonctionne sur ordinateur, tablette et smartphone.
INT-02	Les pages principales sont accessibles et faciles à utiliser ; les images sont correctement affichées.
INT-03	L’interface est disponible en français, en anglais et en arabe, avec une disposition RTL correcte en arabe, y compris sur mobile.
INT-04	Les éléments restent visibles et lisibles en thème clair et en thème sombre.
INT-05	Les menus déroulants et popovers sont correctement positionnés.
INT-06	Les préférences de langue et de thème des comptes authentifiés sont persistées côté serveur et restaurées sur un autre appareil.

15.9. Exigences backend (statut BACKEND REQUIRED)
Réf.	Critère d’acceptation
BCK-01	Toutes les règles de rôle, de propriété, de désignation active, de statut de compte et d’appartenance à une classe sont appliquées côté serveur pour chaque opération (BKD-01).
BCK-02	La création d’une association et de son User est atomique ; la réinitialisation de mot de passe est cohérente (BKD-02).
BCK-03	Des désignations concurrentes ne peuvent pas dépasser trois représentants actifs par classe (BKD-03).
BCK-04	Les réactions et inscriptions sont uniques et la capacité est respectée en cas de requêtes concurrentes (BKD-04).
BCK-05	Les suppressions sont transactionnelles et les snapshots de notifications survivent aux entités supprimées (BKD-05).
BCK-06	Les mots de passe sont hachés ; les mots de passe temporaires ne sont ni stockés en clair ni exposés dans les réponses d’API (BKD-06).
BCK-07	Les images sont validées côté serveur (type réel, contenu, taille) avant stockage (BKD-07).
BCK-08	Aucune identité, aucun rôle ni aucune permission fournis par le client n’est accepté comme preuve (BKD-08).
BCK-09	La désactivation d’un compte Association révoque ses sessions actives ; les anciennes sessions restent invalides après réactivation, ce qui impose une nouvelle authentification.

16. Décisions actées et points à clarifier
Aucun point fonctionnel n’est ouvert concernant les droits du directeur sur les Class Issues : la décision est confirmée. Le directeur peut modifier le statut et supprimer tout Class Issue après confirmation, mais ne peut pas modifier son titre ni sa description. Les droits de modification du représentant auteur restent limités aux signalements dont le statut est PENDING.
Les points suivants ne sont pas tranchés explicitement par les exigences du présent document. Ils sont conservés en l’état, sans interprétation, et devront être décidés par l’équipe avant la conception détaillée du backend.
N°	Sujet	Constat	Traitement en attendant
1	Droits du directeur sur les Class Issues — décision confirmée	Le directeur peut consulter, modifier le statut et supprimer tout signalement. Il ne peut pas modifier le titre ni la description.	Décision actée et intégrée au chapitre 5.7.3, aux règles de gestion et aux critères d’acceptation. Aucun point ouvert.

17. Évolutions ultérieures
Après la validation du MVP, plusieurs évolutions pourront être envisagées :
•	Déploiement de la plateforme dans plusieurs établissements.
•	Gestion de plusieurs établissements avec une architecture multi-tenant.
•	Application mobile.
•	Notifications push et notifications en temps réel.
•	Messagerie entre utilisateurs.
•	Assistant intelligent pour accompagner les étudiants.
•	Réservation des salles et des espaces.
•	Intégration des emplois du temps.
•	Statistiques avancées pour la direction.
•	Vérification institutionnelle des comptes étudiants.
Le travail backend décrit au paragraphe 3.3 (API, base de données, authentification et autorisations serveur, stockage sécurisé des fichiers, notifications côté serveur) constitue la prochaine étape naturelle du projet.
18. Conclusion
Ce projet vise à proposer une solution numérique centralisée pour améliorer la communication et faciliter la gestion de la vie étudiante au sein d’un établissement.
Le Mini MVP se concentre sur les besoins essentiels : inscription des étudiants, publications, réactions et commentaires, événements, signalements des classes, profils, notifications internes et administration. Il est actuellement réalisé sous la forme d’un prototype frontend reposant sur des données simulées et le localStorage.
Le développement progressif permettra de valider les fonctionnalités principales auprès d’un établissement pilote, d’intégrer un backend sécurisé, puis d’envisager une évolution vers une solution plus complète et éventuellement multi-établissements.
