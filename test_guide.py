"""Test the browser sandbox and opt-in listener on an isolated page. No real tabs recorded."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium')
    page=b.new_page()
    page.goto('http://127.0.0.1:8792/')
    q=page.locator
    for target in ('#record','.task','#workspace .row button','#workspace .primary','#record'):
        q(target).first.click()
    assert q('#guide input').count()==3
    q('#guide input').first.fill('Start review')
    with page.expect_download() as out:q('#json').click()
    assert json.loads(out.value.path().read_text())['steps'][0]['title']=='Start review'
    page.set_content('<button>Continue</button><form><button type="button">Omit me</button></form><input type="password">')
    page.add_script_tag(path=str(Path(__file__).with_name('capture.js')))
    page.evaluate("""() => {
    window.events=[]
    window.chrome.runtime={connect:()=>({postMessage:d=>events.push(d),disconnect(){},onDisconnect:{addListener(){}}})}
    installRecorder('test')
    }""")
    q('input').fill('dummy')
    q('form button').click()
    q('button').first.click()
    page.get_by_text('Stepwise · Stop',exact=False).click()
    q('button').first.click()
    assert page.evaluate('events')==[dict(action='Click',target='Continue',kind='button')]
    b.close()
