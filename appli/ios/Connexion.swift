
// Connexion du joueur (signVia, src/js/75-compte.js) : la feuille d'Apple, ou la page de Google et Discord dans le navigateur du système.
@objc(Connexion)
class Connexion: CAPPlugin, CAPBridgedPlugin, ASAuthorizationControllerDelegate, ASAuthorizationControllerPresentationContextProviding, ASWebAuthenticationPresentationContextProviding {
    let identifier = "Connexion"
    let jsName = "Connexion"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "apple", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "navigateur", returnType: CAPPluginReturnPromise)
    ]
    private var attente: CAPPluginCall?
    private var page: ASWebAuthenticationSession?

    private func fenetre() -> ASPresentationAnchor { bridge?.viewController?.view.window ?? ASPresentationAnchor() }
    func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor { fenetre() }
    func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor { fenetre() }

    // Apple reçoit l'empreinte du nombre au hasard, le serveur reçoit le nombre : un jeton volé ne peut pas resservir
    @objc func apple(_ call: CAPPluginCall) {
        guard let nonce = call.getString("nonce") else { call.reject("nonce absent"); return }
        DispatchQueue.main.async {
            self.attente?.reject("annulé", "annule")
            self.attente = call
            let demande = ASAuthorizationAppleIDProvider().createRequest()
            demande.requestedScopes = [.email]
            demande.nonce = SHA256.hash(data: Data(nonce.utf8)).map { String(format: "%02x", $0) }.joined()
            let c = ASAuthorizationController(authorizationRequests: [demande])
            c.delegate = self
            c.presentationContextProvider = self
            c.performRequests()
        }
    }
    func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        if let c = authorization.credential as? ASAuthorizationAppleIDCredential, let d = c.identityToken, let t = String(data: d, encoding: .utf8) {
            attente?.resolve(["token": t])
        } else {
            attente?.reject("jeton absent")
        }
        attente = nil
    }
    func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        let stop = (error as? ASAuthorizationError)?.code == .canceled
        attente?.reject(error.localizedDescription, stop ? "annule" : "echec")
        attente = nil
    }

    @objc func navigateur(_ call: CAPPluginCall) {
        guard let a = call.getString("url"), let url = URL(string: a), url.scheme == "https" else { call.reject("adresse refusée"); return }
        DispatchQueue.main.async {
            let p = ASWebAuthenticationSession(url: url, callbackURLScheme: "bamboobrigade") { retour, erreur in
                self.page = nil
                if let r = retour { call.resolve(["url": r.absoluteString]); return }
                let stop = (erreur as? ASWebAuthenticationSessionError)?.code == .canceledLogin
                call.reject(erreur?.localizedDescription ?? "échec", stop ? "annule" : "echec")
            }
            p.presentationContextProvider = self
            self.page = p
            if !p.start() { self.page = nil; call.reject("navigateur indisponible", "echec") }
        }
    }
}
