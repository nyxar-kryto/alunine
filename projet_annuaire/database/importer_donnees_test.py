# Importe donnees_test.sql dans la base annuaire_uiya et affiche l'erreur exacte en cas de problème.
# Utilisation (dans le dossier du projet) :  python database\importer_donnees_test.py
import os, sys, mysql.connector

fichier = os.path.join(os.path.dirname(os.path.abspath(__file__)), "donnees_test.sql")
try:
    cx = mysql.connector.connect(host="localhost", user="root", password="", database="annuaire_uiya", charset="utf8mb4")
except mysql.connector.Error as e:
    sys.exit(f"Connexion impossible : {e}\n-> WampServer est-il vert ? La base annuaire_uiya existe-t-elle (creer_base_mysql.py) ?")
cur = cx.cursor()
cur.execute("SELECT COUNT(*) FROM filiere WHERE libelle_filiere='Marketing'")
if cur.fetchone()[0]:
    sys.exit("Les données de test sont déjà présentes. Pour recommencer : python database\\creer_base_mysql.py puis relancez ce script.")

lignes = [l.strip() for l in open(fichier, encoding="utf-8") if l.strip() and not l.startswith("--")]
try:
    for n, l in enumerate(lignes, 1):
        if l.upper().startswith(("USE ", "SET ")): continue
        cur.execute(l)
    cx.commit()
except mysql.connector.Error as e:
    cx.rollback()
    sys.exit(f"ERREUR à l'instruction {n} : {e}\n{l[:250]}")

cur.execute("SELECT COUNT(*) FROM ancien_etudiant"); print("Import terminé. Anciens étudiants en base :", cur.fetchone()[0])
cur.execute("SELECT statut_compte, COUNT(*) FROM utilisateur GROUP BY statut_compte"); print(cur.fetchall())
