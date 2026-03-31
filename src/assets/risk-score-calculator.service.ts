import { Injectable } from '@nestjs/common';
import {
  AgentStatus,
  AgentType,
  IncidentStatus,
  Severity,
  VulnStatus,
} from '../common/enums';
import { Asset } from './entities/asset.entity';

@Injectable()
export class RiskScoreCalculator {
  calculate(asset: Partial<Asset>): number {
    let score = 0;
    const now = new Date();

    const agents = asset.securityAgents ?? [];
    const vulns = asset.vulnerabilities ?? [];
    const incidents = asset.incidents ?? [];

    // ========================
    // 🛡️ 1. EDR DETECTIONS (0–20)
    // ========================
    const edrAgent = agents.find((a) => a.type === AgentType.EDR);

    if (!edrAgent) {
      score += 20; // EDR yo‘q → katta risk
    } else if (edrAgent.status === AgentStatus.ERROR) {
      score += 15; // detection bor
    } else if (edrAgent.status === AgentStatus.INACTIVE) {
      score += 10;
    }

    // ========================
    // 🐛 2. VULNERABILITIES (CVSS) (0–25)
    // ========================
    const openVulns = vulns.filter((v) => v.status === VulnStatus.OPEN);

    let cvssScore = 0;

    for (const v of openVulns) {
      if (v.cvssScore >= 9) cvssScore += 5;
      else if (v.cvssScore >= 7) cvssScore += 3;
      else if (v.cvssScore >= 4) cvssScore += 1;
    }

    score += Math.min(cvssScore, 25);

    // ========================
    // 🩹 3. MISSING PATCHES (0–15)
    // ========================
    const missingPatches = openVulns.filter(
      (v) => v.patchAvailable && v.status !== VulnStatus.PATCHED,
    ).length;

    score += Math.min(missingPatches * 3, 15);

    // ========================
    // 🌐 4. EXPOSURE (0–10)
    // ========================
    if (asset.isInternetFacing) {
      score += 10;
    }

    // ========================
    // 🔑 5. PRIVILEGED ACCESS (0–10)
    // ========================
    if (asset.hasPrivilegedAccess) {
      score += 10;
    }

    // ========================
    // 🚨 6. INCIDENT HISTORY (0–20)
    // ========================
    const activeIncidents = incidents.filter(
      (i) =>
        i.status !== IncidentStatus.RESOLVED &&
        i.status !== IncidentStatus.CLOSED,
    );

    const recentIncidents = activeIncidents.filter((i) => {
      const days =
        (now.getTime() - new Date(i.detectedAt).getTime()) /
        (1000 * 60 * 60 * 24);
      return days <= 30;
    });

    let incidentScore = 0;

    for (const i of recentIncidents) {
      if (i.severity === Severity.CRITICAL) incidentScore += 5;
      else if (i.severity === Severity.HIGH) incidentScore += 3;
      else if (i.severity === Severity.MEDIUM) incidentScore += 1;
    }

    score += Math.min(incidentScore, 20);

    // ========================
    // FINAL (0–100)
    // ========================
    return Math.min(100, Math.round(score));
  }
}
