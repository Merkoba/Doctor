{
  description = "Doctor — a simple one-page documentation generator using XML syntax";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";

  outputs =
    { self, nixpkgs }:
    let
      pkgJson = builtins.fromJSON (builtins.readFile ./package.json);
      systems = [
        "x86_64-linux"
        "aarch64-linux"
      ];
      forAllSystems = f: nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});
    in
    {
      packages = forAllSystems (pkgs: rec {
        doctormake = pkgs.buildNpmPackage {
          pname = pkgJson.name;
          version = pkgJson.version;
          src = pkgs.lib.cleanSource ./.;
          npmDepsHash = "sha256-0B+PtYhvp+pnI9ucpha2L4qypZP2Kkxx4nmI5RI4EnY=";
          dontNpmBuild = true;

          meta = with pkgs.lib; {
            description = "A simple one-page documentation generator using XML syntax";
            homepage = "https://merkoba.github.io/Doctor/";
            license = licenses.asl20;
            mainProgram = "doctormake";
          };
        };
        default = doctormake;
      });

      apps = forAllSystems (
        pkgs:
        let
          pkg = self.packages.${pkgs.stdenv.hostPlatform.system}.doctormake;
        in
        rec {
          doctormake = {
            type = "app";
            program = "${pkg}/bin/doctormake";
          };
          default = doctormake;
        }
      );

      devShells = forAllSystems (pkgs: {
        default = pkgs.mkShell {
          packages = [
            pkgs.nodejs
            pkgs.git
          ];
          shellHook = ''
            echo "doctor dev shell — run: node doctor.js <input.xml> [output.html]"
          '';
        };
      });
    };
}
