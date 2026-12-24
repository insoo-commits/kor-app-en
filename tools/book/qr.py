"""교재 PDF: QR codes for many links in one go.  stdin: JSON list of URLs → stdout: JSON {url: "<svg …>"}.  Called by tools/book/make.js."""
import io, json, re, sys
import segno

out = {}
for u in json.load(sys.stdin):
    b = io.BytesIO()
    segno.make(u, error='m').save(b, kind='svg', border=0, xmldecl=False, svgns=True, dark='#16202C')
    out[u] = re.sub(r'width="(\d+)" height="(\d+)"', r'viewBox="0 0 \1 \2"', b.getvalue().decode(), count=1)
json.dump(out, sys.stdout)
