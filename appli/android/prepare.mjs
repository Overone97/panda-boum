// Après « npx cap add android » : icône, fond de lancement, portrait seul, bouton retour, clé d'essai.
import {readFileSync as R,writeFileSync as W,copyFileSync as C,readdirSync as D,rmSync} from 'node:fs';
const A='android/app/',res=A+'src/main/res/',S='android-src/',ed=(f,g)=>{const a=R(f,'utf8'),b=g(a);if(a===b)throw new Error('rien changé : '+f);W(f,b)};
for(const d of D(res))for(const f of D(res+d))if(f.endsWith('.png'))C(S+(f==='splash.png'?'fond':/foreground/.test(f)?'avant':'icone')+'.png',`${res}${d}/${f}`);
rmSync(res+'drawable-v24/ic_launcher_foreground.xml',{force:true});
ed(A+'src/main/AndroidManifest.xml',s=>s.replace('android:name=".MainActivity"','android:name=".MainActivity"\n            android:screenOrientation="portrait"'));
C(S+'MainActivity.java',A+'src/main/java/io/github/overone97/bamboobrigade/MainActivity.java');C(S+'essai.p12',A+'essai.p12');
// Appli d'ESSAI : autre identifiant et clé publique de ce dépôt. La vraie sortie aura sa propre clé, jamais mise ici.
ed(A+'build.gradle',s=>s.replace(/versionCode 1\s+versionName "1.0"/,`versionCode ${process.env.GITHUB_RUN_NUMBER||1}\n        versionName "essai ${process.env.GITHUB_RUN_NUMBER||1}"`).replace('buildTypes {',`signingConfigs { essai { storeFile file('essai.p12'); storePassword 'essai-public'; keyAlias 'essai'; keyPassword 'essai-public' } }
    buildTypes {
        essai { initWith debug; debuggable false; applicationIdSuffix ".essai"; signingConfig signingConfigs.essai; matchingFallbacks = ['release'] }`));
// Barres du téléphone : sombres et assorties au bois du jeu quand Android ne laisse pas la page passer dessous
ed(res+'values/styles.xml',s=>s.replace(/(<style name="AppTheme.NoActionBar"[^>]*>)/,'$1\n        <item name="android:windowBackground">@color/fond</item>'));
W(res+'values/fond.xml','<resources><color name="fond">#3a2418</color></resources>\n');
