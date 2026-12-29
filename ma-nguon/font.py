import re,base64,subprocess
g=lambda u,*a:subprocess.run(['curl','-sf','-A','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',u],capture_output=True,check=True).stdout
c=g('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;800&display=swap').decode()
o=[]
for n,b in re.findall(r'/\* (\S+) \*/\s*(@font-face \{.*?\})',c,re.S):
    if n in('latin','vietnamese'):
        u=re.search(r'url\((.*?)\)',b)[1];b=b.replace(u,'data:font/woff2;base64,'+base64.b64encode(g(u)).decode());o.append(re.sub(r'\s+',' ',b))
s='/* Be Vietnam Pro, giấy phép SIL OFL 1.1 */\n'+'\n'.join(o);s=s.replace('font-weight: 800','font-weight: 700 800')
open('font.css','w').write(s);print(len(o),len(s))
