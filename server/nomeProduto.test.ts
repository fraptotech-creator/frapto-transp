import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { emailRecuperacaoSenha } from "./_core/emailTemplates";
import { mensagemApp, mensagemAtivacao } from "../client/src/lib/driverAccess";

// Trava da troca de nome (Frapto Transp → Frotaclara, 05/12/2026): o que o
// CLIENTE e o MOTORISTA recebem fora da tela precisa sair com o nome novo.
const ANTIGO = /Frapto Transp/;

describe("nome do produto nas mensagens enviadas", () => {
  it("e-mail de recuperação de senha", () => {
    const e = emailRecuperacaoSenha({
      link: "https://x/r?t=1",
      validadeHoras: 1,
    });
    for (const parte of [e.assunto, e.texto, e.html]) {
      expect(parte).toContain("Frotaclara");
      expect(parte).not.toMatch(ANTIGO);
    }
  });

  it("mensagens de WhatsApp do motorista", () => {
    const msgs = [
      mensagemAtivacao({ usuario: "joao", link: "https://x/a" }),
      mensagemApp("https://x/motorista"),
    ];
    for (const m of msgs) {
      expect(m).toContain("Frotaclara");
      expect(m).not.toMatch(ANTIGO);
    }
  });

  it("atalho na tela de início (manifest e iPhone) com o nome novo", () => {
    const raiz = path.resolve(__dirname, "..");
    const manifest = JSON.parse(
      readFileSync(
        path.join(raiz, "client/public/manifest.webmanifest"),
        "utf8"
      )
    ) as { name: string; short_name: string };
    expect(manifest.name).toBe("Frotaclara");
    expect(manifest.short_name).toBe("Frotaclara");
    const html = readFileSync(path.join(raiz, "client/index.html"), "utf8");
    expect(html).toContain(
      '<meta name="apple-mobile-web-app-title" content="Frotaclara" />'
    );
    expect(html).not.toMatch(ANTIGO);
  });

  it("remetente padrão mostra o nome na caixa de entrada", async () => {
    const anterior = process.env.EMAIL_REMETENTE;
    delete process.env.EMAIL_REMETENTE;
    try {
      vi.resetModules();
      const { ENV } = await import("./_core/env");
      expect(ENV.emailRemetente).toBe(
        "Frotaclara <nao-responda@fraptotransp.com.br>"
      );
    } finally {
      if (anterior !== undefined) process.env.EMAIL_REMETENTE = anterior;
    }
  });
});
