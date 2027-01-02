package io.github.overone97.bamboobrigade;

import android.os.Bundle;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle b) {
        registerPlugin(Connexion.class);
        super.onCreate(b);
        // Ajouté après Capacitor, donc appelé en premier : le jeu ferme son panneau, sinon l'appli passe derrière sans s'arrêter
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                getBridge().getWebView().evaluateJavascript("!!(window.retour&&window.retour())", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
            }
        });
    }
}
