import json, re, collections
rows=[]
for line in open('scripts/data/auction_list_2027_raw.txt'):
    f=line.rstrip('\n').split('|')
    if len(f)<19: continue
    sr,st,code,first,last,country,state,dob,spec,bat,bowl,test,odi,t20,ipl,team,ipl26,cua,price=f
    m=re.match(r'^(\S+)\s+(.+)$',code)
    if m: code,first=m.group(1),m.group(2)
    status='Capped' if cua=='C' else ('Associate' if 'Associate' in ipl26 else 'Uncapped')
    ipl26=re.sub(r'\s*(Uncapped|Associate)','',ipl26)
    BOWL={'RA MF':'Right-arm medium-fast','RA F M':'Right-arm fast-medium','LA F M':'Left-arm fast-medium','RA OS':'Right-arm off-spin','RA LS':'Right-arm leg-spin','LA S O':'Left-arm orthodox','RA F':'Right-arm fast','LA F':'Left-arm fast','LA Unorthodox':'Left-arm wrist-spin','LA MF':'Left-arm medium-fast'}
    rows.append(dict(sr=int(sr),set=int(st),setCode=code,first=first.strip(),last=last.strip(),name=(first.strip()+' '+last.strip()).strip(),country=country,state=state,dob=dob,
      role={'BA':'Batter','AR':'All-rounder','BO':'Bowler','WK':'Wicketkeeper'}[spec],bat=bat,bowl=BOWL.get(bowl,bowl),test=int(test or 0),odi=int(odi or 0),t20i=int(t20 or 0),ipl=int(ipl or 0),
      team2026=team.lower() or None,ipl2026=int(ipl26) if ipl26 else None,status=status,base=int(price)))
c=collections.Counter
ind=[r for r in rows if r['country']=='India']
print(len(rows),'indian',len(ind),'overseas',len(rows)-len(ind),'assoc',sum(r['status']=='Associate' for r in rows))
print('capped ind',sum(r['status']=='Capped' for r in ind),'capped os',sum(r['status']=='Capped' and r['country']!='India' for r in rows),'uncapped ind',sum(r['status']=='Uncapped' for r in ind),'uncapped os',sum(r['status']!='Capped' and r['country']!='India' for r in rows))
print(sorted(c(r['base'] for r in rows).items(),reverse=True))
print(c(r['team2026'] for r in rows))
json.dump(rows,open('src/data/gen/auctionList2027.json','w'),indent=0,ensure_ascii=False)
