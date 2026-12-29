"""Optional, high-precision offline checks. Requires mpmath and Node, not used by lessons."""
import json
from pathlib import Path
import subprocess
import sys

import mpmath as mp

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from atg import capstone as c, zeta as z  # noqa: E402


def javascript(source):
    return subprocess.check_output(['node', '-e', source], cwd=ROOT, text=True)


def samples():
    mp.mp.dps = 60
    points = [(i/20,t) for i in range(2,19)
              for t in (0,1,5,9,14,14.134725,18,21,21.02204,24,25)]
    refs = [mp.zeta(mp.mpc(str(s), str(t))) for s,t in points]
    for d in [24,32,48,64]:
        js = json.loads(javascript("const Z=require('./docs/assets/js/atg11.js');"
                        "console.log(JSON.stringify(" + json.dumps(points) +
                        ".map(([s,t])=>Z.complexZeta(s,t," + str(d) + "))));"))
        py = [z.complex_zeta(s,t,d) for s,t in points]
        other = [complex(*pair) for pair in js]
        if len(other) != len(py):
            raise ValueError("missing sample")
        a=max(abs(v-r) for v,r in zip(py,refs))
        b=max(abs(v-r) for v,r in zip(other,refs))
        delta=max(abs(x-y) for x,y in zip(py,other))
        print(f"D={d} points={len(points)} Python {float(a):.6g} JS {float(b):.6g} difference {delta:.6g}")
        if delta > 1e-11 or (d == 64 and max(a, b) > 1e-9):
            raise ArithmeticError("sampled accuracy regression")


def windows():
    code = """const C=require('./docs/assets/js/atg12.js');
    for (const p of C.primes) for(let n=1;n<=120;n++){
      const a=C.pairSurvey(n,p),b=C.search(n,p);
      console.log(JSON.stringify([n,p,a.count,C.str(a.observed),C.str(a.density),C.str(a.gap),b.pairs,C.redesign(a).count]));
    }"""
    data=javascript(code).splitlines()
    if len(data)!=720:
        raise ValueError("window count mismatch")
    for line,(p,n) in zip(data,((p,n) for p in c.PRIMES for n in range(1,121))):
        r=c.pair_survey(n,p)
        expected=[n,p,r['count'],str(r['observed']),str(r['density']),str(r['gap']),c.search(n,p)['pairs'],r['redesign']]
        if json.loads(line)!=expected:
            raise ArithmeticError((line,expected))
    for n,p in [(1,2),(5,5),(30,5),(30,7),(120,13)]:
        result=javascript("const C=require('./docs/assets/js/atg12.js');"
                          f"process.stdout.write(C.csv(C.pairSurvey({n},{p})));")
        source="m,r,first_common_tested_prime_or_zero\n"+''.join(
            f"{m},{r},{v}\n" for m,r,v in c.pair_rows(n,p))
        if result!=source:
            raise ValueError("CSV mismatch")
    print("PASS 720 surveys, 720 searches, five complete CSV comparisons")


if __name__=='__main__':
    print('mpmath',mp.__version__)
    samples()
    windows()
