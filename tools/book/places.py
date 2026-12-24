"""교재 PDF: on which page each lesson starts, and the final save.

    python3 -I places.py <pdf>                 prints {"n": pages, "at": {"n0": 3, …}}  (named destinations → 1-based page)
    python3 -I places.py <pdf> save [title]    also rewrites the file smaller (pypdf) with fixed document information
                                               (no creation date, no random file ID: the same pages give the same bytes)
Called by tools/book/print.js.
"""
import io, json, sys
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject


def places(r):
    ids = {p.indirect_reference.idnum: i + 1 for i, p in enumerate(r.pages)}
    return {"n": len(r.pages), "at": {k.lstrip('/'): ids[d.raw_get('/Page').idnum] for k, d in r.named_destinations.items()}}


f = sys.argv[1]
r = PdfReader(f)
if len(sys.argv) > 2 and sys.argv[2] == "save":
    w = PdfWriter(clone_from=r)
    w.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True)
    for p in w.pages:
        p.compress_content_streams()
    info = w._info.get_object() if w._info is not None else None
    if info is not None:
        for k in ("/CreationDate", "/ModDate"):
            if k in info:
                del info[NameObject(k)]
    w.add_metadata({"/Producer": "JeyCampus", "/Creator": "JeyCampus (jeycampus.pages.dev)", **({"/Title": sys.argv[3]} if len(sys.argv) > 3 else {})})
    w._ID = None
    out = io.BytesIO(); w.write(out)
    r = PdfReader(io.BytesIO(out.getvalue()))   # read back what was written: a broken file must fail here, not on a learner's phone
    res = places(r)
    with open(f, "wb") as o:
        o.write(out.getvalue())
    print(json.dumps(res))
else:
    print(json.dumps(places(r)))
