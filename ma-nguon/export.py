# Dạy bộ phân loại: hồi quy softmax trên TF-IDF nhị phân. Dùng: python3 export.py <C> <tệp ra>
import json,sys,numpy as np,base64,warnings;warnings.filterwarnings('ignore')
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import normalize
o=json.load(open('/tmp/feats.json'));N=len(o)
# mỗi câu học hai lần: có dấu và không dấu
docs=[x[2] for x in o]+[x[4] for x in o];y=[x[1] for x in o]*2
v=CountVectorizer(analyzer=lambda x:x,binary=True,min_df=2);X=v.fit_transform(docs).astype(float)
idf=np.log(1+len(docs)/np.asarray(X.sum(0)).ravel())
wt=np.array([{'K':.6}.get(x[0],1.) for x in o]*2)
fit=lambda X,idf:LogisticRegression(C=float(sys.argv[1]),max_iter=300).fit(normalize(X.multiply(idf).tocsr()),y,sample_weight=wt)
m=fit(X,idf);keep=np.sort(np.argsort(-(np.abs(m.coef_).max(0)*idf))[:7000]);X=X[:,keep];idf=idf[keep];m=fit(X,idf);W=m.coef_.T;s=np.abs(W).max()/127
q=np.round(W/s).astype(np.int8);names=v.get_feature_names_out()[keep]
open(sys.argv[2],'w').write('/* Trọng số học từ %d câu. Tạo tự động, không sửa tay. */\nvar MODEL='%N+json.dumps(dict(c=list(m.classes_),b=[round(float(x),3) for x in m.intercept_],s=float(s),i=[round(float(x),2) for x in idf],f=' '.join(names),w=base64.b64encode(q.tobytes()).decode()),ensure_ascii=False,separators=(',',':'))+';\n')
print(N,len(names))
