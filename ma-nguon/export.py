import json,sys,numpy as np,base64,warnings;warnings.filterwarnings('ignore')
sys.argv+=['','']
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import normalize
o=json.load(open('/tmp/feats.json'));hold=set(sys.argv[1].split(','));tr=[x for x in o if x[0] not in hold]
v=CountVectorizer(analyzer=lambda x:x,binary=True,min_df=2);X=v.fit_transform([x[2] for x in tr]).astype(float);n=X.shape[0]
idf=np.log(1+n/np.asarray(X.sum(0)).ravel());y=[x[1] for x in tr]
fit=lambda X,idf:LogisticRegression(C=40,max_iter=200).fit(normalize(X.multiply(idf).tocsr()),y)
m=fit(X,idf);keep=np.sort(np.argsort(-(np.abs(m.coef_).max(0)*idf))[:7000])
X=X[:,keep];idf=idf[keep];m=fit(X,idf);W=m.coef_.T;s=np.abs(W).max()/127
names=v.get_feature_names_out()[keep]
q=np.round(W/s).astype(np.int8)
json.dump
open(sys.argv[2],'w').write('/* Trọng số học từ %d câu. Tạo tự động, không sửa tay. */\nvar MODEL='%n+json.dumps(dict(c=list(m.classes_),b=[round(float(x),3) for x in m.intercept_],s=float(s),i=[round(float(x),2) for x in idf],f=' '.join(names),w=base64.b64encode(q.tobytes()).decode()),ensure_ascii=False,separators=(',',':'))+';\n')
print(n,len(names))
