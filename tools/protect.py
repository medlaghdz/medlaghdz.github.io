"""MedLagh : chiffre les contenus protégés (captures, cours, PDF) avant chaque commit.
fichier -> fichier.x (IV 12 octets + AES-GCM), le fichier en clair est supprimé.
Les clés ne sont JAMAIS dans le dépôt : elles sont lues dans les variables
d'environnement MEDLAGH_K5 et MEDLAGH_K6 (base64, mêmes valeurs que Firebase secret/5 et secret/6).
Usage : MEDLAGH_K5=... MEDLAGH_K6=... python3 tools/protect.py ."""
import os,re,sys,base64
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
K={'5':base64.b64decode(os.environ['MEDLAGH_K5']),'6':base64.b64decode(os.environ['MEDLAGH_K6'])}
PROT=re.compile(r'^(mod/[^/]+/.+|cours/.+|of2/.+|imgs\.json|oimg2\.json|tmpimg\.json|courses\.json|STE_[^/]+\.pdf)$')
YEAR5=re.compile(r'^mod/(gygy|pedia)/')   # modules de 5e année ; tous les autres : clé de 6e année
root=sys.argv[1] if len(sys.argv)>1 else '.'; n=0
for dp,dn,fn in os.walk(root):
    dn[:]=[d for d in dn if d!='.git']
    for f in fn:
        full=os.path.join(dp,f); rel=os.path.relpath(full,root).replace(os.sep,'/')
        if not PROT.match(rel) or rel.endswith(('.x','.enc')): continue
        y='5' if YEAR5.match(rel) else '6'; iv=os.urandom(12)
        open(full+'.x','wb').write(iv+AESGCM(K[y]).encrypt(iv,open(full,'rb').read(),None)); os.remove(full); n+=1
print('fichiers chiffrés :',n)
