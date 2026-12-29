// Après « npx cap add ios » : icône, fond de lancement, portrait seul, et la barre « Annuler / Rétablir » coupée.
import {readFileSync as R,writeFileSync as W,copyFileSync as C,readdirSync as D} from 'node:fs';
const A='ios/App/App/',ed=(f,g)=>{const a=R(A+f,'utf8'),b=g(a);if(a===b)throw new Error('rien changé : '+f);W(A+f,b)};
for(const d of ['AppIcon.appiconset','Splash.imageset'])for(const f of D(A+'Assets.xcassets/'+d))if(f.endsWith('.png'))C('ios-src/'+(d[0]==='A'?'icone':'fond')+'.png',A+`Assets.xcassets/${d}/${f}`);
ed('Base.lproj/Main.storyboard',s=>s.replace(/customClass="CAPBridgeViewController" customModule="Capacitor"/,'customClass="JeuViewController" customModule="App" customModuleProvider="target"'));
ed('AppDelegate.swift',s=>s.replace('import Capacitor','import Capacitor\nimport WebKit')+`
// iOS ouvre une barre « Annuler / Rétablir » quand on tape à trois doigts : une page web ne peut pas la couper, une appli si.
class JeuWebView: WKWebView {
    override var editingInteractionConfiguration: UIEditingInteractionConfiguration { .none }
}
class JeuViewController: CAPBridgeViewController {
    override func webView(with frame: CGRect, configuration: WKWebViewConfiguration) -> WKWebView {
        JeuWebView(frame: frame, configuration: configuration)
    }
    override var editingInteractionConfiguration: UIEditingInteractionConfiguration { .none }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
}
`);
ed('Info.plist',s=>s.replace(/(<key>UISupportedInterfaceOrientations<\/key>\s*<array>)[\s\S]*?(<\/array>)/,'$1<string>UIInterfaceOrientationPortrait</string>$2').replace(/<dict>/,'<dict>\n\t<key>ITSAppUsesNonExemptEncryption</key><false/>\n\t<key>UIRequiresFullScreen</key><true/>'));
