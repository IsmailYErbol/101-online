# Игра настоящими нажатиями: python3 test/ui.py 6 http://localhost:3000 30
import sys, time, os
from playwright.sync_api import sync_playwright
N=int(sys.argv[1]); URL=sys.argv[2]; SEC=float(sys.argv[3]); O='/tmp/shots/'; os.makedirs(O,exist_ok=True)
NM=['Исмаил','Ахмад','Салих','Мариям','Темірлан','Өміржан Бек','Ерлан','Камбар']; er=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']); P=[]
    for i in range(N):
        c=b.new_context(viewport={'width':393 if i<2 else 375,'height':793 if i<2 else 647},has_touch=True,is_mobile=True,locale='ru-RU',permissions=['microphone'])
        g=c.new_page(); g.on('pageerror',lambda e,i=i:er.append((i,str(e)))); g.on('console',lambda m,i=i:er.append((i,m.text)) if m.type=='error' else None); P.append(g)
    a=P[0]; a.goto(URL); a.wait_for_selector('.play'); time.sleep(.5); a.locator('.tile.blue').click(); a.fill('#nm',NM[0]); a.locator('.panel .btn').click(); a.wait_for_selector('.invite .big'); code=a.locator('.invite .big').inner_text()
    for i,g in enumerate(P[1:],1):
        if i==2: g.goto(URL); g.wait_for_selector('.play'); time.sleep(.4); g.locator('.tile.violet').click(); g.fill('.code-in',code.lower()); g.locator('.panel .btn').click(); g.fill('#nm',NM[i]); g.locator('.panel .btn').click()
        else:
            g.goto(URL+'/?room='+code); g.wait_for_selector('.invite'); g.fill('#nm',NM[i]); time.sleep(.2)
            if i==1: g.screenshot(path=O+'invited.png')
            g.locator('.play').click()
        g.wait_for_selector('.list')
    a.get_by_text(f'{N}/8').wait_for(); a.screenshot(path=O+'lobby.png'); a.get_by_label('Микрофон').click(); P[1].get_by_label('Микрофон').click(); time.sleep(1)
    print('голос:',P[1].evaluate("[...document.querySelectorAll('#audio audio')].filter(a=>a.srcObject).length"))
    a.get_by_text('Начать игру').click(); a.wait_for_selector('.hand'); time.sleep(.8); T=time.time(); mv=0; ends=0; er_q=[]; SH=[None]
    while time.time()-T<SEC:
        if a.locator('.res').count():
            time.sleep(.4); a.screenshot(path=O+'result.png'); ends+=1
            if a.get_by_role('button',name='Следующий раунд').count(): a.get_by_role('button',name='Следующий раунд').click(); a.wait_for_selector('.res',state='detached'); continue
            break
        for i,g in enumerate(P):
            y=g.locator('.hand .yes')
            if y.count():
                if not g.locator('.hand .sel').count(): y.last.dispatch_event('click')
                if mv==12: g.screenshot(path=O+'play.png')
                g.locator('.act.move').dispatch_event('click'); mv+=1
                if g.locator('.suitb').count():
                    if 'q' not in er_q: er_q.append('q'); time.sleep(.4); g.screenshot(path=O+'suit.png'); SH[0]=g
                    g.locator('.suitb').nth(mv%4).dispatch_event('click')
                    if SH[0]: SH[0]=None; time.sleep(.8); g.screenshot(path=O+'order.png')
                time.sleep(.07); break
            d=g.locator('.act.take.need:not(:disabled)')
            if d.count(): d.dispatch_event('click'); mv+=1; time.sleep(.07); break
    print('ходов',mv,'раундов',ends,'сдвиг страницы',a.evaluate("[document.scrollingElement.scrollHeight-innerHeight,document.scrollingElement.scrollWidth-innerWidth]"),'ошибки',er[:5]); b.close()
