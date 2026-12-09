import hashlib, json, os, pathlib, socket, subprocess, tempfile, time, unittest, urllib.error, urllib.request, uuid
ROOT=pathlib.Path(__file__).resolve().parents[1]
class IntakeTests(unittest.TestCase):
    def test_pilot_end_to_end(self):
        with tempfile.TemporaryDirectory() as tmp:
            os.chmod(tmp,0o700)
            with socket.socket() as s:
                s.bind(('127.0.0.1',0));port=s.getsockname()[1]
            token='e'*40;viewer='v'*40
            env={**os.environ,'LEXBL_LIVE_APPROVED':'true','LEXBL_LIVE_DIR':tmp,'LEXBL_STORE_KEY':'test-only-key-'+'x'*32,'LEXBL_PRIVACY_VERSION':'test-v1','LEXBL_PUBLIC_ORIGIN':'https://example.org','LEXBL_STAFF_HASHES':json.dumps({'editor':{'hash':hashlib.sha256(token.encode()).hexdigest(),'role':'editor'},'viewer':{'hash':hashlib.sha256(viewer.encode()).hexdigest(),'role':'viewer'}})}
            proc=subprocess.Popen(['php','-S',f'127.0.0.1:{port}','-t',str(ROOT/'server')],env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
            def req(path,data=None,auth=None,origin='https://example.org'):
                headers={'Content-Type':'application/json','Origin':origin}
                if auth:headers['Authorization']='Bearer '+auth
                r=urllib.request.Request(f'http://127.0.0.1:{port}/api/'+path,data=None if data is None else json.dumps(data).encode(),headers=headers)
                try:
                    with urllib.request.urlopen(r,timeout=4) as res:return res.status,json.load(res)
                except urllib.error.HTTPError as e:return e.code,json.load(e)
            try:
                for _ in range(30):
                    try:status,_=req('staff-leads.php');break
                    except urllib.error.URLError:time.sleep(.1)
                else:self.fail('PHP server did not start')
                self.assertEqual(status,401)
                d=dict(name='Fictional test',organisation='Sample test institution',email='test@example.org',mobile='9999999999',state='Maharashtra',city='Sample city',profile='Education promoter',entity='Trust',pathway='New school',budget='To be discussed',land='Searching for land',opening='Exploratory',contact='Telephone discussion',consent='accepted',privacyVersion='test-v1',website='',requestId=str(uuid.uuid4()),attribution={'utm_source':'test','utm_campaign':'draft'})
                self.assertEqual(req('live-enquiry.php',d,origin='https://invalid.example')[0],403)
                self.assertEqual(req('live-enquiry.php',{**d,'website':'bot'})[0],422)
                self.assertEqual(req('live-enquiry.php',{**d,'consent':'no'})[0],422)
                code,first=req('live-enquiry.php',d);self.assertEqual(code,201);self.assertTrue(first['received']);self.assertFalse(first['duplicate'])
                code,again=req('live-enquiry.php',d);self.assertEqual(code,200);self.assertEqual(again['reference'],first['reference']);self.assertTrue(again['duplicate'])
                self.assertEqual(req('live-enquiry.php',{**d,'requestId':str(uuid.uuid4())})[1]['reference'],first['reference'])
                rows=req('staff-leads.php',auth=viewer)[1]['records'];self.assertEqual(len(rows),1);ident=rows[0]['id']
                record=req('staff-leads.php?id='+ident,auth=token)[1];self.assertEqual(record['privacyVersion'],'test-v1');self.assertNotIn('fingerprint',record)
                patch=dict(id=ident,revision=0,stage='Qualification',owner='staff1',handoff='Pending',checks=[True]+[False]*5)
                self.assertEqual(req('staff-leads.php',patch,viewer)[0],403)
                code,result=req('staff-leads.php',patch,token);self.assertEqual(code,200);self.assertEqual(result['revision'],1);self.assertEqual(result['history'][-1]['actor'],'editor')
                self.assertEqual(req('staff-leads.php',patch,token)[0],409)
                self.assertEqual(req('staff-leads.php?id='+ident,auth=token)[1]['stage'],'Qualification')
                files=list(pathlib.Path(tmp).glob('lead-*.json'));self.assertEqual(len(files),1);self.assertEqual(files[0].stat().st_mode&0o777,0o600)
            finally:proc.terminate();proc.wait(timeout=5)
if __name__=='__main__':unittest.main()
