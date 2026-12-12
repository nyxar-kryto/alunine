# INSTALLATION EN UNE SEULE COMMANDE : crée la base annuaire_uiya puis importe les 32 étudiants de test.
# Peut être relancé autant de fois que vous voulez (il repart toujours d'une base propre).
# Utilisation (dans le dossier du projet) :   python database\installer_tout.py
import os, subprocess, sys

try:
    import mysql.connector
except ImportError:
    sys.exit("ÉTAPE MANQUANTE : le connecteur MySQL n'est pas installé.\n-> Tapez :  pip install mysql-connector-python\n   puis relancez :  python database\\installer_tout.py")
try:
    mysql.connector.connect(host="localhost", user="root", password="").close()
except mysql.connector.Error as e:
    sys.exit(f"CONNEXION À MYSQL IMPOSSIBLE : {e}\n-> 1) WampServer doit être démarré (icône VERTE dans la barre des tâches).\n"
             "   2) Le mot de passe de 'root' doit être vide (réglage par défaut de WampServer).")

dossier = os.path.dirname(os.path.abspath(__file__))
for etape, script in (("1/2  Création de la base", "creer_base_mysql.py"), ("2/2  Import des 32 étudiants de test", "importer_donnees_test.py")):
    print(f"\n=== {etape} ===")
    if subprocess.run([sys.executable, os.path.join(dossier, script)]).returncode:
        sys.exit(f"\nÉCHEC à l'étape {etape}. Copiez-moi le message d'erreur affiché juste au-dessus.")

print("\n==============================================")
print(" INSTALLATION TERMINÉE")
print(" Ouvrez : http://localhost/projet_annuaire/")
print(" Administrateur : Nom Administrateur / Prénom MAN / admin@gmail.com / Admin2026!")
print(" Ancien étudiant : Nom Diallo / Prénom Moussa / moussa.diallo@gmail.com / Test2026A")
print("==============================================")
