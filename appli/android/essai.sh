set -e
P=io.github.overone97.bamboobrigade.essai
photo(){ adb exec-out screencap -p > "sortie/$1.png"; }
devant(){ adb shell dumpsys activity activities | grep -m1 -i "topResumedActivity\|mResumedActivity"; }
adb install sortie/BambooBrigade-essai.apk
adb logcat -c
adb shell dumpsys webviewupdate | grep -m1 "Current WebView"
adb shell am start -W -n $P/io.github.overone97.bamboobrigade.MainActivity
sleep 25; photo jeu
# Roue dentée, puis le bouton retour doit fermer les réglages sans quitter le jeu, et le suivant mettre l'appli de côté
read W H < <(adb shell wm size | tail -1 | sed 's/.*: //;s/x/ /'); echo "écran $W x $H"
adb shell input tap $((W*65/1000)) $((H*84/1000)); sleep 10; photo reglages
adb shell input keyevent 4; sleep 10; photo retour; devant
adb shell input keyevent 4; sleep 2; devant; photo dehors
adb shell pidof $P && echo "toujours en vie"
adb logcat -d | grep -i "capacitor\|chromium\|FATAL" | tail -60 > sortie/journal.txt; cat sortie/journal.txt
