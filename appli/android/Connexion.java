package io.github.overone97.bamboobrigade;

import android.content.Intent;
import android.net.Uri;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// Connexion du joueur (signVia, src/js/75-compte.js) : la page de Google ou Discord s'ouvre dans le navigateur du téléphone,
// qui rappelle l'appli par bamboobrigade://connexion. Le code reçu ne sert à rien sans la clé gardée dans l'appli (PKCE).
@CapacitorPlugin(name = "Connexion")
public class Connexion extends Plugin {
    private PluginCall attente;
    private boolean parti;

    @PluginMethod
    public void navigateur(PluginCall call) {
        Uri u = Uri.parse(call.getString("url", ""));
        if (!"https".equals(u.getScheme())) { call.reject("adresse refusée"); return; }
        if (attente != null) attente.reject("annulé", "annule");
        attente = call;
        parti = false;
        try { getActivity().startActivity(new Intent(Intent.ACTION_VIEW, u)); }
        catch (Exception e) { attente = null; call.reject("navigateur indisponible", "echec"); }
    }

    // Android peut avoir fermé l'appli pendant la connexion : elle redémarre alors avec la réponse, que le jeu vient lire ici
    @PluginMethod
    public void reponse(PluginCall call) {
        JSObject o = new JSObject();
        String r = retour(getActivity().getIntent());
        if (r != null) { o.put("url", r); getActivity().getIntent().setData(null); }
        call.resolve(o);
    }

    private String retour(Intent i) {
        Uri u = i == null ? null : i.getData();
        return u != null && "bamboobrigade".equals(u.getScheme()) ? u.toString() : null;
    }

    @Override
    protected void handleOnNewIntent(Intent i) {
        String r = retour(i);
        if (r == null || attente == null) return;
        JSObject o = new JSObject();
        o.put("url", r);
        attente.resolve(o);
        attente = null;
        i.setData(null);
    }

    @Override
    protected void handleOnPause() { if (attente != null) parti = true; }

    // Revenu sans réponse : le joueur a fermé la page
    @Override
    protected void handleOnResume() {
        if (attente != null && parti) { attente.reject("annulé", "annule"); attente = null; }
    }
}
