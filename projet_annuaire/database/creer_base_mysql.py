# Annuaire des anciens étudiants - MAN
# Création de la base de données MySQL (6 tables du cahier des charges)
#
# Avant de lancer :
#   1. Ouvrir XAMPP et démarrer le module MySQL
#   2. Installer le connecteur :  pip install mysql-connector-python
#   3. Lancer :  python creer_base_mysql.py

import mysql.connector

# Paramètres par défaut de XAMPP : utilisateur root, mot de passe vide
connexion = mysql.connector.connect(host="localhost", user="root", password="")
curseur = connexion.cursor()

# ---------- BASE DE DONNÉES ----------
# Attention : supprime l'ancienne base "annuaire_uiya" si elle existe
curseur.execute("DROP DATABASE IF EXISTS annuaire_uiya")
curseur.execute("CREATE DATABASE annuaire_uiya CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
curseur.execute("USE annuaire_uiya")

# ---------- 2.1 UTILISATEUR ----------
curseur.execute("""
CREATE TABLE utilisateur (
    id_utilisateur    INT AUTO_INCREMENT PRIMARY KEY,
    email             VARCHAR(150) NOT NULL UNIQUE,
    mot_de_passe_hash VARCHAR(255) NOT NULL,
    role              ENUM('ADMINISTRATEUR', 'ANCIEN_ETUDIANT', 'ETUDIANT_ACTUEL') NOT NULL,
    statut_compte     ENUM('EN_ATTENTE_VALIDATION', 'ACTIF', 'REJETE', 'DESACTIVE')
                      NOT NULL DEFAULT 'EN_ATTENTE_VALIDATION',
    email_verifie     TINYINT(1) NOT NULL DEFAULT 0,
    date_creation     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    date_mise_a_jour  DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    motif_decision    VARCHAR(500) NULL,
    date_decision     DATETIME NULL,
    id_admin_decision INT NULL,
    echec_connexion   INT NOT NULL DEFAULT 0,
    bloque_jusqua     DATETIME NULL
) ENGINE=InnoDB
""")

# ---------- 2.3 FILIERE ----------
curseur.execute("""
CREATE TABLE filiere (
    id_filiere      INT AUTO_INCREMENT PRIMARY KEY,
    libelle_filiere VARCHAR(100) NOT NULL UNIQUE,
    description     TEXT NULL
) ENGINE=InnoDB
""")

# ---------- 2.4 PROMOTION ----------
curseur.execute("""
CREATE TABLE promotion (
    id_promotion      INT AUTO_INCREMENT PRIMARY KEY,
    annee_debut       SMALLINT NOT NULL,
    annee_fin         SMALLINT NOT NULL,
    libelle_promotion VARCHAR(50) NOT NULL UNIQUE,
    CHECK (annee_fin >= annee_debut)
) ENGINE=InnoDB
""")

# ---------- 2.5 DIPLOME ----------
curseur.execute("""
CREATE TABLE diplome (
    id_diplome      INT AUTO_INCREMENT PRIMARY KEY,
    libelle_diplome VARCHAR(150) NOT NULL UNIQUE,
    niveau          VARCHAR(50) NOT NULL,
    description     TEXT NULL
) ENGINE=InnoDB
""")

# ---------- 2.2 ANCIEN_ETUDIANT ----------
curseur.execute("""
CREATE TABLE ancien_etudiant (
    id_ancien                 INT AUTO_INCREMENT PRIMARY KEY,
    id_utilisateur            INT NOT NULL UNIQUE,
    identifiant_permanent     VARCHAR(50) NOT NULL UNIQUE,
    nom                       VARCHAR(100) NOT NULL,
    prenom                    VARCHAR(100) NOT NULL,
    telephone                 VARCHAR(20) NULL,
    photo                     VARCHAR(255) NULL,
    etablissement             VARCHAR(150) NOT NULL DEFAULT 'MAN',
    situation_professionnelle VARCHAR(100) NULL,
    secteur_activite          VARCHAR(100) NULL,
    entreprise                VARCHAR(150) NULL,
    poste                     VARCHAR(100) NULL,
    competences               TEXT NULL,
    lien_linkedin             VARCHAR(255) NULL,
    lien_portfolio            VARCHAR(255) NULL,
    ville                     VARCHAR(100) NULL,
    mentor                    TINYINT(1) NOT NULL DEFAULT 0,
    visibilite_profil         ENUM('PRIVE', 'MEMBRES', 'PUBLIC') NOT NULL DEFAULT 'PRIVE',
    visible_telephone         TINYINT(1) NOT NULL DEFAULT 0,
    visible_email             TINYINT(1) NOT NULL DEFAULT 0,
    FOREIGN KEY (id_utilisateur) REFERENCES utilisateur (id_utilisateur) ON DELETE CASCADE
) ENGINE=InnoDB
""")

# ---------- 2.6 PARCOURS_ACADEMIQUE ----------
curseur.execute("""
CREATE TABLE parcours_academique (
    id_parcours     INT AUTO_INCREMENT PRIMARY KEY,
    id_ancien       INT NOT NULL,
    id_filiere      INT NOT NULL,
    id_promotion    INT NOT NULL,
    id_diplome      INT NOT NULL,
    annee_obtention SMALLINT NOT NULL,
    FOREIGN KEY (id_ancien)    REFERENCES ancien_etudiant (id_ancien) ON DELETE CASCADE,
    FOREIGN KEY (id_filiere)   REFERENCES filiere (id_filiere),
    FOREIGN KEY (id_promotion) REFERENCES promotion (id_promotion),
    FOREIGN KEY (id_diplome)   REFERENCES diplome (id_diplome)
) ENGINE=InnoDB
""")

# ---------- DEMANDE (rectification / suppression, utilisée par le frontend) ----------
curseur.execute("""
CREATE TABLE demande (
    id_demande     INT AUTO_INCREMENT PRIMARY KEY,
    id_utilisateur INT NOT NULL,
    type           ENUM('rectification', 'suppression') NOT NULL,
    message        TEXT NOT NULL,
    statut         ENUM('EN_ATTENTE', 'ACCEPTEE', 'REFUSEE') NOT NULL DEFAULT 'EN_ATTENTE',
    reponse        VARCHAR(500) NULL,
    date_demande   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_utilisateur) REFERENCES utilisateur (id_utilisateur) ON DELETE CASCADE
) ENGINE=InnoDB
""")

# ---------- JOURNAL (historique des actions de l'administrateur) ----------
curseur.execute("""
CREATE TABLE journal (
    id_journal     INT AUTO_INCREMENT PRIMARY KEY,
    id_utilisateur INT NULL,
    action         VARCHAR(300) NOT NULL,
    date_action    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB
""")

# ---------- DONNÉES DE TEST FICTIVES ----------
# Mots de passe (hachés avec bcrypt, compatibles avec password_verify de PHP) :
#   administrateur : Admin2026!      anciens étudiants de test : Test2026A
HASH_ADMIN = '$2y$10$bSV7B2/5Q5mOk0k3m4kPJOLnZTYsEDjI1Yc4OS/pxpihtt25sQJ9e'
HASH_TEST  = '$2y$10$/K/6F9y1BV0Q8Y1H/ltXVe1mHUl.UiV1enusQbYf6VfZbMBMiluCC'
# (faux hash : le vrai hachage bcrypt sera fait par l'application)
curseur.execute("INSERT INTO filiere (libelle_filiere) VALUES ('Informatique')")
curseur.execute("INSERT INTO filiere (libelle_filiere) VALUES ('Gestion')")

curseur.execute("INSERT INTO promotion (annee_debut, annee_fin, libelle_promotion) VALUES (2020, 2023, 'Promotion 2020-2023')")
curseur.execute("INSERT INTO promotion (annee_debut, annee_fin, libelle_promotion) VALUES (2021, 2024, 'Promotion 2021-2024')")

curseur.execute("INSERT INTO diplome (libelle_diplome, niveau) VALUES ('Licence en Informatique', 'Licence')")
curseur.execute("INSERT INTO diplome (libelle_diplome, niveau) VALUES ('Master en Génie Logiciel', 'Master')")

curseur.execute("""INSERT INTO utilisateur (email, mot_de_passe_hash, role, statut_compte, email_verifie)
                   VALUES ('admin@gmail.com', %s, 'ADMINISTRATEUR', 'ACTIF', 1)""", (HASH_ADMIN,))
curseur.execute("""INSERT INTO utilisateur (email, mot_de_passe_hash, role, statut_compte, email_verifie)
                   VALUES ('awa.kone@gmail.com', %s, 'ANCIEN_ETUDIANT', 'ACTIF', 1)""", (HASH_TEST,))
curseur.execute("""INSERT INTO utilisateur (email, mot_de_passe_hash, role)
                   VALUES ('yao.kouame@gmail.com', %s, 'ANCIEN_ETUDIANT')""", (HASH_TEST,))

curseur.execute("""INSERT INTO ancien_etudiant
    (id_utilisateur, identifiant_permanent, nom, prenom, secteur_activite, entreprise, poste, visibilite_profil)
    VALUES (2, 'MAN-0001', 'Koné', 'Awa', 'Banque', 'Banque Exemple', 'Analyste', 'MEMBRES')""")
curseur.execute("""INSERT INTO ancien_etudiant
    (id_utilisateur, identifiant_permanent, nom, prenom)
    VALUES (3, 'MAN-0002', 'Kouamé', 'Yao')""")

curseur.execute("""INSERT INTO ancien_etudiant
    (id_utilisateur, identifiant_permanent, nom, prenom)
    VALUES (1, 'ADM-0001', 'Administrateur', 'MAN')""")

curseur.execute("""INSERT INTO parcours_academique
    (id_ancien, id_filiere, id_promotion, id_diplome, annee_obtention)
    VALUES (1, 1, 1, 1, 2023)""")

connexion.commit()

# ---------- VÉRIFICATION : recherche d'un ancien étudiant ----------
curseur.execute("""
SELECT a.nom, a.prenom, f.libelle_filiere, p.libelle_promotion, d.libelle_diplome
FROM ancien_etudiant a
JOIN utilisateur u          ON u.id_utilisateur = a.id_utilisateur
JOIN parcours_academique pa ON pa.id_ancien = a.id_ancien
JOIN filiere f              ON f.id_filiere = pa.id_filiere
JOIN promotion p            ON p.id_promotion = pa.id_promotion
JOIN diplome d              ON d.id_diplome = pa.id_diplome
WHERE u.statut_compte = 'ACTIF'
""")
print(curseur.fetchall())

curseur.close()
connexion.close()
