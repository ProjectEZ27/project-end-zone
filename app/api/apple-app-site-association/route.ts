/**
 * Fichier lu par Apple pour relier l'application iPhone au site : l'iPhone peut alors
 * proposer dans l'application le mot de passe enregistré pour projectendzone.fr.
 * Il est servi à l'adresse /.well-known/apple-app-site-association (voir next.config.ts).
 */
export const dynamic = 'force-static'

export function GET() {
  return Response.json({
    // Numéro d'équipe Apple + identifiant de l'application (aucun des deux n'est secret)
    webcredentials: { apps: ['XU8K3W372J.fr.projectendzone.app'] },
  })
}
