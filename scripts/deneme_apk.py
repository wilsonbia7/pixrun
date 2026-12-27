"""The trial app: the shell of a released APK with another page in it, under a name and a package id of its own, so it stands beside the real game.
usage: python scripts/deneme_apk.py <released.apk> <app/www> <out.apk> <version name> <version code>      (needs: cryptography, keytool)"""
import hashlib, os, struct, subprocess, sys, tempfile, zipfile, zlib
from cryptography.hazmat.primitives import hashes, serialization as ser
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.hazmat.primitives.serialization import pkcs12
src, www, out, ver, code = sys.argv[1:6]; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PW = 'pixrun-arkadas'
u32 = lambda n: struct.pack('<I', n); lp = lambda b: u32(len(b)) + b
def manifest(d):   # binary XML: other words in the list of words, another number at versionCode
    old = struct.unpack('<HHIIIIII', d[8:36]); n, flags, size = old[3], old[5], old[2]; assert old[0] == 1 and not flags & 256 and old[4] == 0
    off = struct.unpack('<%dI' % n, d[36:36 + 4 * n]); base = 8 + old[6]; W = []
    for o in off: a = base + o; k = struct.unpack('<H', d[a:a + 2])[0]; W.append(d[a + 2:a + 2 + 2 * k].decode('utf-16le'))
    N = {'com.pixrun.oyun': 'com.pixrun.deneme', 'Pixrun': 'Pixrun Deneme', '1.63': ver}; assert W.count('com.pixrun.oyun') == 1 and W.count('Pixrun') == 1
    V = [q for q in W if q.startswith('1.') and q[2:].isdigit()]; assert len(V) == 1; N[V[0]] = ver; W2 = [N.get(q, q) for q in W]; body = b''; of = []
    for q in W2: of.append(len(body)); e = q.encode('utf-16le'); body += struct.pack('<H', len(e) // 2) + e + b'\0\0'
    body += b'\0' * (-len(body) % 4); h = 28 + 4 * n; pool = struct.pack('<HHIIIIII', 1, 28, h + len(body), n, 0, flags, h, 0) + struct.pack('<%dI' % n, *of) + body
    r = d[8 + size:]; i = W.index('versionCode'); k = r.index(struct.pack('<I', i) + struct.pack('<iHBB', -1, 8, 0, 16)); r = r[:k + 12] + u32(int(code)) + r[k + 16:]
    r = pool + r; return d[:4] + u32(8 + len(r)) + r
Z = zipfile.ZipFile(src); F = []
for i in Z.infolist():
    if i.filename.startswith(('assets/', 'META-INF/')): continue
    b = Z.read(i); F.append((i.filename, manifest(b) if i.filename == 'AndroidManifest.xml' else b, i.compress_type))
for r, _, fs in sorted(os.walk(www)):
    for f in sorted(fs): p = os.path.join(r, f); F.append(('assets/' + os.path.relpath(p, www), open(p, 'rb').read(), 0 if f.endswith(('.png', '.webp', '.woff2')) else 8))
body = bytearray(); cd = b''
for n, b, m in F:
    c = zlib.compressobj(9, 8, -15) if m else None; z = c.compress(b) + c.flush() if m else b; e = n.encode(); at = len(body); pad = b'' if m else b'\0' * (-(at + 30 + len(e)) % 4); H = struct.pack('<HHHHHIIIHH', 20, 0x800, m, 0, 0x5821, zlib.crc32(b), len(z), len(b), len(e), len(pad))
    body += b'PK\3\4' + H + e + pad + z; cd += b'PK\1\2' + struct.pack('<H', 20) + H[:-2] + struct.pack('<HHHHII', 0, 0, 0, 0, 0, at) + e
eocd = lambda o: b'PK\5\6' + struct.pack('<HHHHIIH', 0, 0, len(F), len(F), len(cd), o, 0)
# signature scheme v2: the digest of every megabyte, signed with the friends' key
with tempfile.TemporaryDirectory() as t:
    p = os.path.join(t, 'k.p12'); subprocess.run(['keytool', '-importkeystore', '-srckeystore', os.path.join(ROOT, 'android/pixrun-arkadas.keystore'), '-srcstorepass', PW, '-destkeystore', p, '-deststoretype', 'PKCS12', '-deststorepass', PW], check=True, capture_output=True)
    key, cert, _ = pkcs12.load_key_and_certificates(open(p, 'rb').read(), PW.encode())
D = []
for s in (bytes(body), cd, eocd(len(body))):
    for i in range(0, len(s), 1 << 20): q = s[i:i + (1 << 20)]; D.append(hashlib.sha256(b'\xa5' + u32(len(q)) + q).digest())
top = hashlib.sha256(b'\x5a' + u32(len(D)) + b''.join(D)).digest(); A = 0x0103
sd = lp(lp(u32(A) + lp(top))) + lp(lp(cert.public_bytes(ser.Encoding.DER))) + lp(b''); sig = key.sign(sd, padding.PKCS1v15(), hashes.SHA256()); pub = key.public_key().public_bytes(ser.Encoding.DER, ser.PublicFormat.SubjectPublicKeyInfo)
v2 = lp(lp(lp(sd) + lp(lp(u32(A) + lp(sig))) + lp(pub))); pair = struct.pack('<QI', len(v2) + 4, 0x7109871a) + v2; size = len(pair) + 24
block = struct.pack('<Q', size) + pair + struct.pack('<Q', size) + b'APK Sig Block 42'
open(out, 'wb').write(bytes(body) + block + cd + eocd(len(body) + len(block))); print(out, len(F), 'files', round(os.path.getsize(out) / 1048576, 1), 'MB')
