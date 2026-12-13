# Copies iron-frontier.html to www/ with a debug hook (window.__G) so play.js can drive the game.
import sys, pathlib
repo = pathlib.Path(__file__).resolve().parents[2]
src = (repo / 'iron-frontier.html').read_text().split('\n')
i = max(k for k, l in enumerate(src) if l == '})();')
src.insert(i, 'window.__G={travelTurns,get S(){return S},ui,onClick,startAs,endTurn,autoDeploy,render,T,isPlayer,NB,canLaunch,canAttack,owner,setTab,chooseScenario,turnTo,zoom,svg,byName};')
pathlib.Path('www').mkdir(exist_ok=True)
pathlib.Path('www/iron-frontier.html').write_text('\n'.join(src))
