# Tests automatiques du backend : 12 tests de CONNEXION et 15 tests d'INSCRIPTION.
# Prérequis : WampServer démarré, base créée (creer_base_mysql.py) et données de test importées.
# Utilisation (dans le dossier du projet) :
#     python tests\\lancer_tests.py
#     python tests\\lancer_tests.py http://localhost/projet_annuaire/api/index.php    (autre adresse)
# Les comptes créés par les tests d'inscription (tauto.*@gmail.com) sont supprimés à la fin.
import sys, json, time, urllib.request, urllib.error, http.cookiejar

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost/projet_annuaire/api/index.php"
MDP, ADMIN_MDP = "Test2026A", "Admin2026!"
ACTIF, ATTENTE, REJETE, DESACT, BLOC = ('Diallo', 'Moussa', 'moussa.diallo@gmail.com'), ('Diomandé', 'Prisca', 'prisca.diomande@gmail.com'), ('Amani', 'Arnaud', 'arnaud.amani@gmail.com'), ('Sangaré', 'Viviane', 'viviane.sangare@gmail.com'), ('Dje', 'Christelle', 'christelle.dje@gmail.com')
ADMIN = ("Administrateur", "MAN", "admin@gmail.com")


class Client:
    def __init__(self):
        self.op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
        self.csrf = None
        self.appel("etat")

    def appel(self, action, data=None, csrf=True):
        req = urllib.request.Request(f"{BASE}?action={action}", data=None if data is None else json.dumps(data).encode(),
                                     headers={"Content-Type": "application/json"})
        if csrf and self.csrf:
            req.add_header("X-CSRF-Token", self.csrf)
        try:
            r = self.op.open(req); code, corps = r.status, r.read()
        except urllib.error.HTTPError as e:
            code, corps = e.code, e.read()
        try:
            j = json.loads(corps)
        except ValueError:
            j = {"ok": False, "erreur": "réponse non JSON"}
        if action == "etat":
            self.csrf = j.get("csrf")
        return code, j

    def connexion(self, nom, prenom, email, mdp):
        return self.appel("connexion", {"nom": nom, "prenom": prenom, "email": email, "mdp": mdp})


def connexion(nom, prenom, email, mdp):
    return Client().connexion(nom, prenom, email, mdp)


def refus(res, code, mot=""):
    return res[0] == code and res[1].get("ok") is False and mot in res[1].get("erreur", "").lower()


# ---------------- TESTS DE CONNEXION ----------------
def l01(): r = connexion(ACTIF[0], ACTIF[1], ACTIF[2], MDP); return r[0] == 200 and r[1].get("ok") and r[1]["user"]["role"] == "ancien"
def l02(): r = connexion(*ADMIN, ADMIN_MDP); return r[0] == 200 and r[1].get("ok") and r[1]["user"]["role"] == "admin"
def l03(): return connexion(ACTIF[0].upper(), ACTIF[1].lower(), ACTIF[2].upper(), MDP)[1].get("ok") is True
def l04(): return refus(connexion(ACTIF[0], ACTIF[1], ACTIF[2], "MauvaisMdp1"), 401)
def l05(): return refus(connexion(ACTIF[0], ACTIF[1], "inconnu.xyz@gmail.com", MDP), 401)
def l06(): return refus(connexion("Autre", ACTIF[1], ACTIF[2], MDP), 401)
def l07(): return refus(connexion(ATTENTE[0], ATTENTE[1], ATTENTE[2], MDP), 403, "attente")
def l08(): return refus(connexion(REJETE[0], REJETE[1], REJETE[2], MDP), 403, "rejet")
def l09(): return refus(connexion(DESACT[0], DESACT[1], DESACT[2], MDP), 403, "désactivé")
def l10(): return refus(connexion("", "", "", ""), 400)
def l11():
    r = connexion("x' OR '1'='1", "x' OR '1'='1", ACTIF[2], "' OR '1'='1")
    return r[1].get("ok") is False and r[0] == 401
def l12():
    c = Client()
    for _ in range(5):
        c.connexion(BLOC[0], BLOC[1], BLOC[2], "Faux0000A")
    return refus(c.connexion(BLOC[0], BLOC[1], BLOC[2], MDP), 429, "tentatives")


def l13():  # la session créée par la connexion est réellement reconnue par le serveur
    c = Client(); c.connexion(ACTIF[0], ACTIF[1], ACTIF[2], MDP)
    return (c.appel("etat")[1].get("user") or {}).get("role") == "ancien"


LOGIN = [("L01 Connexion d'un ancien étudiant actif", l01), ("L02 Connexion de l'administrateur", l02),
         ("L03 Nom et email en majuscules acceptés", l03), ("L04 Mot de passe incorrect refusé", l04),
         ("L05 Email inconnu refusé", l05), ("L06 Nom incorrect refusé", l06),
         ("L07 Compte en attente de validation refusé", l07), ("L08 Compte rejeté refusé", l08),
         ("L09 Compte désactivé refusé", l09), ("L10 Champs vides refusés", l10),
         ("L11 Injection SQL à la connexion refusée", l11), ("L12 Blocage après 5 échecs", l12),
         ("L13 Session reconnue par le serveur après connexion", l13)]

# ---------------- TESTS D'INSCRIPTION ----------------
T = str(int(time.time()))
EMAIL, IDENT = f"tauto.{T}@gmail.com", f"TAUTO-{T}"


def dossier(**ch):
    d = {"nom": "Test", "prenom": "Auto", "ident": IDENT, "email": EMAIL, "tel": "0700000000", "poste": "Testeur", "entreprise": "MAN",
         "secteur": "Informatique et numérique", "filiere": "Informatique", "promo": "2023", "diplome": "Licence en Informatique",
         "ville": "Abidjan", "mdp": "Motdepasse1", "consent": True}
    d.update(ch); return d


def ins(**ch):
    return Client().appel("inscription", dossier(**ch))


def nouveau(n): return {"email": f"tauto.{T}.{n}@gmail.com", "ident": f"{IDENT}-{n}"}


def i01(): r = ins(); return r[0] == 200 and r[1].get("ok") is True
def i02(): return refus(connexion("Test", "Auto", EMAIL, "Motdepasse1"), 403, "attente")
def i03(): return refus(ins(email=nouveau(3)["email"]), 409)        # même identifiant permanent que I01
def i04(): return refus(ins(ident=nouveau(4)["ident"]), 409)        # même email que I01
def i05(): return refus(ins(**nouveau(5), mdp="motdepasse1"), 400, "mot de passe")
def i06(): return refus(ins(**nouveau(6), mdp="Ab1"), 400, "mot de passe")
def i07(): return refus(ins(ident=nouveau(7)["ident"], email="pas-un-email"), 400, "email")
def i08(): return refus(ins(**nouveau(8), nom=""), 400)
def i09(): return refus(ins(**nouveau(9), consent=False), 400, "consentement")
def i10(): return refus(ins(**nouveau(10), filiere="Filière inexistante"), 400, "inconnu")
def i11(): return refus(ins(**nouveau(11), promo="1900"), 400, "inconnu")
def i12(): return refus(ins(**nouveau(12), diplome="Diplôme inexistant"), 400, "inconnu")
def i13(): return refus(ins(**nouveau(13), nom="A" * 101), 400, "longueur")
def i14():
    c = Client(); r = c.appel("inscription", dossier(**nouveau(14), nom="Robert'); DROP TABLE utilisateur;--"))
    return r[1].get("ok") is True and connexion(*ADMIN, ADMIN_MDP)[1].get("ok") is True   # la table existe toujours
def i15():
    c = Client(); r = c.appel("inscription", dossier(**nouveau(15)), csrf=False)
    return r[0] == 419 and r[1].get("ok") is False


INSCR = [("I01 Inscription valide acceptée", i01), ("I02 Le nouveau compte reste en attente de validation", i02),
         ("I03 Identifiant permanent déjà utilisé refusé", i03), ("I04 Email déjà utilisé refusé", i04),
         ("I05 Mot de passe sans majuscule ni chiffre refusé", i05), ("I06 Mot de passe trop court refusé", i06),
         ("I07 Email invalide refusé", i07), ("I08 Champ obligatoire manquant refusé", i08),
         ("I09 Consentement absent refusé", i09), ("I10 Filière inconnue refusée", i10),
         ("I11 Promotion inconnue refusée", i11), ("I12 Diplôme inconnu refusé", i12),
         ("I13 Nom trop long refusé", i13), ("I14 Injection SQL dans le nom neutralisée", i14),
         ("I15 Requête sans jeton de sécurité (CSRF) refusée", i15)]


def lancer(titre, tests, rapport):
    print(f"\n=== {titre} ==="); rapport.append(f"=== {titre} ===")
    ok = 0
    for nom, f in tests:
        try:
            res = bool(f())
        except Exception as e:
            res = False; nom += f"  [erreur : {e}]"
        ok += res; ligne = f"{'REUSSI' if res else 'ECHEC '}  {nom}"
        print(("✔ " if res else "✘ ") + ligne); rapport.append(ligne)
    bilan = f"Résultat : {ok}/{len(tests)} tests réussis"; print(bilan); rapport.append(bilan + "\n")
    return ok == len(tests)


def nettoyer():
    try:
        import mysql.connector
        cx = mysql.connector.connect(host="localhost", user="root", password="", database="annuaire_uiya")
        cu = cx.cursor()
        cu.execute("DELETE FROM utilisateur WHERE email LIKE 'tauto.%@gmail.com'")
        cu.execute("UPDATE utilisateur SET echec_connexion=0, bloque_jusqua=NULL")
        cx.commit(); cx.close()
    except Exception as e:
        print("(nettoyage ignoré :", e, ")")


if __name__ == "__main__":
    try:
        Client()
    except Exception as e:
        sys.exit(f"Serveur injoignable ({e}). WampServer est-il démarré ? Adresse testée : {BASE}")
    rap = []
    a = lancer("TESTS DE CONNEXION", LOGIN, rap)
    b = lancer("TESTS D'INSCRIPTION", INSCR, rap)
    nettoyer()
    open("rapport_tests.txt", "w", encoding="utf-8").write("\n".join(rap))
    print("\nRapport enregistré dans rapport_tests.txt")
    sys.exit(0 if a and b else 1)
