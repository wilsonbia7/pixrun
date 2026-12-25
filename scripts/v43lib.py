"""A js file of new top-level pieces laid over the page: what the page already has under that name is replaced, the rest goes to the end."""
import re
def lay(p, js):
    parts = re.split(r'\n(?=(?:/\*|//|(?:async )?function\b|const |let |[A-Za-z_$][\w$]* = ))', '\n' + js.strip('\n')); add = []; pre = []
    for q in parts:
        if not q.strip(): continue
        if re.match(r'\s*(/\*|//)', q): add.append(q); continue
        m = re.match(r'(?:async )?function ([\w$]+)\(|(?:const|let) ([\w$]+) = ', q.lstrip('\n')); n = m and (m.group(1) or m.group(2))
        if n and re.search(r'\n(?:async )?(?:function %s\(|(?:const|let|var) %s = )' % (re.escape(n), re.escape(n)), p.t): p.swap(n, q.strip('\n'))
        else: add.append(q)
    p.add('\n'.join(add))
