import json, os, pathlib, subprocess, tempfile, time, unittest, urllib.request, urllib.error, socket
ROOT=pathlib.Path(__file__).resolve().parents[1]
class LifecycleTest(unittest.TestCase):
    def test_private_revisioned_state(self):
        with tempfile.TemporaryDirectory() as tmp:
            ident="a"*32
            pathlib.Path(tmp,ident+".json").write_text(json.dumps({"id":ident,"mode":"fictional-test"}))
            with socket.socket() as sock:
                sock.bind(("127.0.0.1",0)); port=sock.getsockname()[1]
            token="fictional-test-token-"+"x"*32
            env={**os.environ,"LEXBL_TEST_LIFECYCLE":"true","LEXBL_LIFECYCLE_TOKEN":token,"LEXBL_DATA_DIR":tmp}
            proc=subprocess.Popen(["php","-S",f"127.0.0.1:{port}","-t",str(ROOT/"server")],env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
            url=f"http://127.0.0.1:{port}/api/lifecycle.php?id={ident}"
            def request(data=None,auth=True):
                headers={"Content-Type":"application/json"}
                if auth: headers["Authorization"]="Bearer "+token
                req=urllib.request.Request(url,data=None if data is None else json.dumps(data).encode(),headers=headers)
                try:
                    with urllib.request.urlopen(req,timeout=3) as res:return res.status,json.load(res)
                except urllib.error.HTTPError as e:return e.code,json.load(e)
            try:
                for _ in range(30):
                    try:
                        status,_=request(auth=False);break
                    except urllib.error.URLError:time.sleep(.1)
                else:self.fail("PHP server did not start")
                self.assertEqual(status,401)
                self.assertEqual(request()[1]["revision"],0)
                payload={"revision":0,"stage":"Feasibility","checks":[True,False,False,False,False,False]}
                status,result=request(payload)
                self.assertEqual(status,200);self.assertEqual(result["revision"],1)
                self.assertEqual(request(payload)[0],409)
                self.assertEqual(request()[1]["stage"],"Feasibility")
                self.assertEqual(request({"revision":1,"stage":"Approved","checks":[True]*6})[0],422)
            finally:proc.terminate();proc.wait(timeout=5)
if __name__=="__main__":unittest.main()
