import ExpoModulesCore
import GameKit
import UIKit

/// Game Center köprüsü. Oyuncu hesabı istenmez; kimlik doğrulamayı iOS yapar.
/// Not: Game Center skoru cihazdan alır, sunucuda doğrulamaz. Oyun kuralları JS tarafında yeniden hesaplanır.
public final class GameCenterModule: Module {
  private var authStarted = false

  public func definition() -> ModuleDefinition {
    Name("GameCenter")
    Events("onAuthChange")

    /// Kimlik doğrulamayı başlatır. Sonuç `onAuthChange` ile gelir (iOS bunu oyun boyunca yeniden çağırabilir).
    AsyncFunction("authenticate") { () -> Void in
      guard !self.authStarted else {
        self.emitAuth(error: nil)
        return
      }
      self.authStarted = true
      GKLocalPlayer.local.authenticateHandler = { [weak self] viewController, error in
        guard let self else { return }
        if let viewController {
          self.appContext?.utilities?.currentViewController()?.present(viewController, animated: true)
          return
        }
        self.emitAuth(error: error)
      }
    }.runOnQueue(.main)

    Function("isAuthenticated") { () -> Bool in
      GKLocalPlayer.local.isAuthenticated
    }

    /// `expectedEnd`: dönemli ligde JS'in beklediği dönem sonu (ms). Uyuşmazsa skor yanlış döneme yazılmaz.
    AsyncFunction("submitScore") { (id: String, score: Int, context: Int, expectedEnd: Double?) async throws -> Void in
      guard GKLocalPlayer.local.isAuthenticated else { throw GameCenterError("OTURUM_YOK") }
      let board = try await Self.loadBoard(id)
      if let expectedEnd {
        guard let start = board.startDate else { throw GameCenterError("DONEM_YOK") }
        let end = start.addingTimeInterval(board.duration).timeIntervalSince1970 * 1000
        guard abs(end - expectedEnd) < 60_000 else { throw GameCenterError("DONEM_UYUSMUYOR") }
        try await board.submitScore(score, context: context, player: GKLocalPlayer.local)
      } else {
        try await GKLeaderboard.submitScore(score, context: context, player: GKLocalPlayer.local, leaderboardIDs: [id])
      }
    }

    AsyncFunction("loadEntries") { (id: String, friendsOnly: Bool, count: Int) async throws -> [String: Any] in
      guard GKLocalPlayer.local.isAuthenticated else { throw GameCenterError("OTURUM_YOK") }
      let board = try await Self.loadBoard(id)
      let range = NSRange(location: 1, length: min(max(count, 1), 100))
      let (own, entries, total) = try await board.loadEntries(
        for: friendsOnly ? .friendsOnly : .global, timeScope: .allTime, range: range)
      var result: [String: Any] = ["total": total, "entries": entries.map(Self.serialize)]
      if let own { result["own"] = Self.serialize(own) }
      return result
    }
  }

  private static func loadBoard(_ id: String) async throws -> GKLeaderboard {
    guard let board = try await GKLeaderboard.loadLeaderboards(IDs: [id]).first else {
      throw GameCenterError("LIG_YOK")
    }
    return board
  }

  private static func serialize(_ entry: GKLeaderboard.Entry) -> [String: Any] {
    [
      "rank": entry.rank,
      "score": entry.score,
      "name": entry.player.displayName,
      "context": entry.context,
      "date": entry.date.timeIntervalSince1970 * 1000,
      "isLocal": entry.player.gamePlayerID == GKLocalPlayer.local.gamePlayerID
    ]
  }

  private func emitAuth(error: Error?) {
    let player = GKLocalPlayer.local
    var body: [String: Any] = ["authenticated": player.isAuthenticated]
    if player.isAuthenticated { body["name"] = player.displayName }
    if let error { body["error"] = error.localizedDescription }
    sendEvent("onAuthChange", body)
  }
}

private func GameCenterError(_ neden: String) -> Exception {
  Exception(name: "GameCenterError", description: neden, code: neden)
}
