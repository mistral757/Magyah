import json,sys
# sor: név;bőr;hajszín;frizura;szakáll[;kopas][;?]  — a „?" bizonytalan
o={};biz=[]
for l in open(sys.argv[1],encoding="utf8"):
    l=l.strip()
    if not l or l.startswith("#"):continue
    p=l.split(";");n=p[0];v={"bor":int(p[1]),"hajSzin":int(p[2]),"haj":int(p[3]),"szakall":int(p[4]),"fejpant":False}
    for x in p[5:]:
        if x=="?":biz.append(n)
        elif x:v["kopas"]=float(x)
    o[n]=v
json.dump(o,open(sys.argv[2],"w"),ensure_ascii=False);json.dump(list(o),open(sys.argv[2].replace(".json","nevek.json"),"w"),ensure_ascii=False)
json.dump(biz,open(sys.argv[2].replace(".json","biz.json"),"w"),ensure_ascii=False);print(len(o),"bizonytalan:",len(biz))
