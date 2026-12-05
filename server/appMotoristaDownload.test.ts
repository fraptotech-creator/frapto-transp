import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { NOME_ARQUIVO_APK, URL_APK_MOTORISTA } from "./_core/appMotorista";

// O site redireciona /baixar/app-motorista.apk para o asset da Release mais
// recente. Se o nome aqui divergir do que o workflow publica, o motorista
// recebe 404 — esta trava amarra os dois.
describe("download do app do motorista", () => {
  const workflow = readFileSync(
    path.resolve(__dirname, "../.github/workflows/build-apk.yml"),
    "utf8"
  );

  it("o servidor aponta para o nome que o workflow publica", () => {
    expect(workflow).toMatch(
      new RegExp(
        `^\\s*APK_NAME:\\s*${NOME_ARQUIVO_APK.replace(".", "\\.")}\\s*$`,
        "m"
      )
    );
    expect(URL_APK_MOTORISTA.endsWith(`/${NOME_ARQUIVO_APK}`)).toBe(true);
  });

  it("arquivo com o nome do produto", () => {
    expect(NOME_ARQUIVO_APK).toBe("frotaclara-motorista.apk");
  });
});
