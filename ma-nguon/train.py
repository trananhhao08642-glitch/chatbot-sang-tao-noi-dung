import json,sys,numpy as np
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import normalize
o=json.load(open('/tmp/feats.json'))
def run(tr,te,C,md):
    v=CountVectorizer(analyzer=lambda x:x,binary=True,min_df=md);X=v.fit_transform([x[2] for x in tr]).astype(float)
    df=np.asarray(X.sum(0)).ravel();idf=np.log(1+X.shape[0]/df)
    f=lambda M:normalize(M.multiply(idf).tocsr())
    m=LogisticRegression(C=C,max_iter=300).fit(f(X),[x[1] for x in tr])
    P=m.predict_proba(f(v.transform([x[2] for x in te]).astype(float)));return m,v,idf,P
te=[x for x in o if x[0]=='C'];tr=[x for x in o if x[0] not in('C','H')]
for C in(5,20,60):
  for md in(1,2):
    m,v,idf,P=run(tr,te,C,md);y=np.array([x[1] for x in te]);cl=m.classes_;o3=np.argsort(-P,1)
    print(C,md,len(v.vocabulary_),'C1',round((cl[o3[:,0]]==y).mean(),3),'top3',round(np.mean([y[i] in cl[o3[i,:3]] for i in range(len(y))]),3))
