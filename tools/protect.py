"""MedLagh : chiffre les contenus protégés (captures, cours, PDF) avant chaque commit.
fichier -> fichier.x (IV 12 octets + AES-GCM), le fichier en clair est supprimé.
Une clé par module (mêmes valeurs que Firebase) : gygy -> secret/5, pedia -> secret/pedia,
ste et fichiers à la racine -> secret/6, sys -> secret/sys, endo -> secret/endo, neuro -> secret/neuro.
Les clés ne sont JAMAIS dans le dépôt : variables d'environnement MEDLAGH_K5, MEDLAGH_KPEDIA, MEDLAGH_K6, MEDLAGH_KSYS, MEDLAGH_KENDO, MEDLAGH_KNEURO.
Usage : MEDLAGH_K5=... MEDLAGH_KPEDIA=... MEDLAGH_K6=... MEDLAGH_KSYS=... python3 tools/protect.py ."""
import os,re,sys,base64
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
K={n:base64.b64decode(os.environ['MEDLAGH_K'+n.upper()]) for n in ('5','umc','derma','opht','geria','epid','medleg','orl','pedia','6','sys','endo','neuro','pharma','anapath','immuno','parasito','endo3','micro','digest','psy','pneumo','cardio','infec','neuro4','hemonco','hge','uro','ortho','endo2','cardio2','digest2','uri2','neuro2','immuno2','biochem','cyto','anato','embryo','physio','histo','ssh','biophy','biostat','chimie') if os.environ.get('MEDLAGH_K'+n.upper())}
KEYN={'umc':'umc','derma':'derma','opht':'opht','geria':'geria','epid':'epid','medleg':'medleg','orl':'orl','cardio2':'cardio2','digest2':'digest2','uri2':'uri2','neuro2':'neuro2','immuno2':'immuno2','endo2':'endo2','biochem':'biochem','cyto':'cyto','anato':'anato','embryo':'embryo','physio':'physio','histo':'histo','ssh':'ssh','ortho':'ortho','uro':'uro','hge':'hge','hemonco':'hemonco','neuro4':'neuro4','infec':'infec','cardio':'cardio','pneumo':'pneumo','psy':'psy','digest':'digest','micro':'micro','endo3':'endo3','parasito':'parasito','immuno':'immuno','anapath':'anapath','pharma':'pharma','gygy':'5','pedia':'pedia','endo':'endo','neuro':'neuro','ste':'6','sys':'sys'}
PROT=re.compile(r'^(mod/[^/]+/.+|cours/.+|of2/.+|imgs\.json|oimg2\.json|tmpimg\.json|courses\.json|STE_[^/]+\.pdf)$')
root=sys.argv[1] if len(sys.argv)>1 else '.'; n=0
for dp,dn,fn in os.walk(root):
    dn[:]=[d for d in dn if d!='.git']
    for f in fn:
        full=os.path.join(dp,f); rel=os.path.relpath(full,root).replace(os.sep,'/')
        if not PROT.match(rel) or rel.endswith(('.x','.enc')): continue
        m=re.match(r'^mod/([^/]+)/',rel); y=KEYN.get(m.group(1),'6') if m else '6'; iv=os.urandom(12)
        open(full+'.x','wb').write(iv+AESGCM(K[y]).encrypt(iv,open(full,'rb').read(),None)); os.remove(full); n+=1
print('fichiers chiffrés :',n)
