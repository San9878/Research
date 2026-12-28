"""Read-only publication guard for diagrams, translations and completed records."""
from pathlib import Path
import json,re
def verify_presentation(root):
    root=Path(root);read=lambda rel:json.loads((root/rel).read_text(encoding='utf-8-sig'))
    page=(root/'Bitacora.html').read_text(encoding='utf-8')
    for name in ['pipeline-explorer.js','pipeline-explorer.css']:
        assert (root/'recursos'/name).is_file() and name in page,('Missing diagram asset',name)
    assert page.count('data-pipeline-model=')==2
    assert 'vg-endonerf-depth-v2' in page and '0.15737' in page and '0.16636' in page
    entries=read('tablas/menu_experimentos_unificado.json')['experiments'];ids={str(r['id']).lower() for r in entries}
    for n in [13,14,15]:
        if re.search(r'id="[^\"]*\be'+str(n)+r'[-\"]',page):assert 'e'+str(n) in ids,('Completed experiment hidden by export',n)
    assert not any(r.get('status') in {'prepared','pending'} for r in entries)
    # EndoNeRF media must remain absent from the public geometry registry.
    clouds=read('reconstrucciones/interactivo/clouds.json')['clouds'];assert all(c.get('dataset')!='EndoNeRF' for c in clouds)
    assert 'scared_pose_sync_v1' not in page and 'SCARED_POSE_SYNC' not in page
    for base,key in [('metrics','entries'),('clouds','clouds'),('trajectories','trajectories')]:
        js=(root/'reconstrucciones/interactivo'/(base+'.js')).read_text(encoding='utf-8');payload=js[js.index('=')+1:].strip().rstrip(';');assert json.loads(payload)==read('reconstrucciones/interactivo/'+base+'.json'),base
    en=(root/'recursos/i18n/en.js').read_text(encoding='utf-8');assert json.loads(en[len('window.BOOK_EN='):].strip().rstrip(';'))==read('recursos/i18n/en.json')
    return {'passed':True,'diagrams':2,'completed_robustness_records_preserved':True,'EndoNeRF_media_public':False,'pending_records_public':False}
