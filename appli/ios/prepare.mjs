// Après « npx cap add ios » : icône, fond de lancement, portrait seul, iPhone seul, fiche de confidentialité, et la barre « Annuler / Rétablir » coupée.
import {readFileSync as R,writeFileSync as W,copyFileSync as C,readdirSync as D} from 'node:fs';
const A='ios/App/App/',ed=(f,g)=>{const a=R(A+f,'utf8'),b=g(a);if(a===b)throw new Error('rien changé : '+f);W(A+f,b)};
for(const d of ['AppIcon.appiconset','Splash.imageset'])for(const f of D(A+'Assets.xcassets/'+d))if(f.endsWith('.png'))C('ios-src/'+(d[0]==='A'?'icone':'fond')+'.png',A+`Assets.xcassets/${d}/${f}`);
ed('Base.lproj/Main.storyboard',s=>s.replace(/customClass="CAPBridgeViewController" customModule="Capacitor"/,'customClass="JeuViewController" customModule="App" customModuleProvider="target"'));
ed('AppDelegate.swift',s=>s.replace('import Capacitor','import Capacitor\nimport WebKit\nimport AuthenticationServices\nimport CryptoKit')+`
// iOS ouvre une barre « Annuler / Rétablir » quand on tape à trois doigts : une page web ne peut pas la couper, une appli si.
class JeuWebView: WKWebView {
    override var editingInteractionConfiguration: UIEditingInteractionConfiguration { .none }
}
class JeuViewController: CAPBridgeViewController {
    override func webView(with frame: CGRect, configuration: WKWebViewConfiguration) -> WKWebView {
        JeuWebView(frame: frame, configuration: configuration)
    }
    override func capacitorDidLoad() { bridge?.registerPluginInstance(Connexion()) }
    override var editingInteractionConfiguration: UIEditingInteractionConfiguration { .none }
}
`+R('ios-src/Connexion.swift','utf8'));
ed('Info.plist',s=>s.replace(/(<key>UISupportedInterfaceOrientations<\/key>\s*<array>)[\s\S]*?(<\/array>)/,'$1<string>UIInterfaceOrientationPortrait</string>$2').replace(/<dict>/,'<dict>\n\t<key>ITSAppUsesNonExemptEncryption</key><false/>\n\t<key>UIRequiresFullScreen</key><true/>\n\t<key>CFBundleLocalizations</key><array><string>fr</string><string>en</string></array>'));

// iPhone seul (pas de captures iPad à fournir), et la fiche de confidentialité ajoutée au projet sur le modèle de capacitor.config.json
C('ios-src/App.entitlements',A+'App.entitlements');
C('ios-src/PrivacyInfo.xcprivacy',A+'PrivacyInfo.xcprivacy');
{const P='ios/App/App.xcodeproj/project.pbxproj',a=R(P,'utf8'),l=a.split('\n'),m=l.filter(x=>x.includes('capacitor.config.json')),ids=[...new Set(m.join(' ').match(/\b[0-9A-F]{24}\b/g))];
 if(m.length!==4||ids.length!==2)throw new Error('projet iPhone inattendu : '+m.length+' lignes, '+ids.length+' identifiants');
 const neuf=x=>x.replaceAll('capacitor.config.json','PrivacyInfo.xcprivacy').replace('text.json','text.xml').replaceAll(ids[0],'BB00000000000000000000A1').replaceAll(ids[1],'BB00000000000000000000A2');
 const b=l.flatMap(x=>m.includes(x)?[x,neuf(x)]:[x]).join('\n').replace(/TARGETED_DEVICE_FAMILY = "1,2"/g,'TARGETED_DEVICE_FAMILY = 1').replace(/MARKETING_VERSION = [^;]+/g,'MARKETING_VERSION = '+(process.env.VERSION_APPLI||'1.0.0')).replace(/INFOPLIST_FILE = /g,'CODE_SIGN_ENTITLEMENTS = App/App.entitlements;\n\t\t\t\tINFOPLIST_FILE = ').replace(/CURRENT_PROJECT_VERSION = [^;]+/g,'CURRENT_PROJECT_VERSION = '+(process.env.NUMERO||1));
 if(!/TARGETED_DEVICE_FAMILY = 1;/.test(b)||!/CODE_SIGN_ENTITLEMENTS/.test(b))throw new Error('réglage iPhone seul ou droits absents');W(P,b)}
