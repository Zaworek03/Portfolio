# Wdrożenie na Proxmoxie przez Cloudflare Tunnel

Strona to statyczny build Astro. Kontener serwuje gotowe pliki Caddym na porcie 80,
a `cloudflared` wystawia je na świat tunelem wychodzącym — bez otwierania portów na routerze.

**Bez własnej domeny działa tylko quick tunnel:** adres `https://losowe-slowa.trycloudflare.com`
zmienia się przy każdym restarcie usługi. Przejście na stały adres opisane jest na końcu.

---

## 1. Kontener LXC (w shellu hosta Proxmox)

Pobierz szablon Debiana, jeśli go nie masz:

```bash
pveam update && pveam download local debian-12-standard_12.7-1_amd64.tar.zst
```

Utwórz i uruchom kontener (ID 110 zmień, jeśli zajęte):

```bash
pct create 110 local:vztmpl/debian-12-standard_12.7-1_amd64.tar.zst --hostname portfolio --cores 1 --memory 1024 --swap 512 --rootfs local-lvm:8 --net0 name=eth0,bridge=vmbr0,ip=dhcp --unprivileged 1 --features nesting=1 --onboot 1 --password
```

```bash
pct start 110 && pct enter 110
```

1 vCPU i 1 GB RAM wystarczą — pamięć zjada tylko build, samo serwowanie to kilkadziesiąt MB.

## 2. Pakiety w kontenerze

```bash
apt update && apt install -y curl git rsync debian-keyring debian-archive-keyring apt-transport-https
```

Node 22 (Astro 7 wymaga co najmniej 20):

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | bash - && apt install -y nodejs
```

Caddy:

```bash
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg && curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | tee /etc/apt/sources.list.d/caddy-stable.list && apt update && apt install -y caddy
```

cloudflared:

```bash
curl -fsSL https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64 -o /usr/local/bin/cloudflared && chmod +x /usr/local/bin/cloudflared
```

## 3. Kod i pierwszy build

```bash
git clone https://github.com/Zaworek03/Portfolio.git /opt/portfolio
```

```bash
install -m 755 /opt/portfolio/deploy/update.sh /usr/local/bin/portfolio-update && mkdir -p /srv/portfolio
```

```bash
portfolio-update
```

## 4. Caddy

```bash
cp /opt/portfolio/deploy/Caddyfile /etc/caddy/Caddyfile && systemctl restart caddy && curl -sI localhost | head -1
```

Ostatnia komenda ma zwrócić `HTTP/1.1 200 OK`.

## 5. Tunel

```bash
cp /opt/portfolio/deploy/cloudflared.service /etc/systemd/system/cloudflared.service && systemctl daemon-reload && systemctl enable --now cloudflared
```

Odczytaj przydzielony adres:

```bash
journalctl -u cloudflared -n 50 --no-pager | grep -o 'https://[a-z0-9-]*\.trycloudflare\.com' | tail -1
```

Zapisz go, żeby trafił do linków w `<head>`, i przebuduj:

```bash
journalctl -u cloudflared -n 50 --no-pager | grep -o 'https://[a-z0-9-]*\.trycloudflare\.com' | tail -1 > /etc/portfolio-site-url && portfolio-update
```

**Ten krok trzeba powtórzyć po każdym restarcie `cloudflared`**, bo adres się zmienia.

## 6. Aktualizacja strony

Po każdym pushu do `main`:

```bash
pct exec 110 -- portfolio-update
```

---

## Stały adres (po kupieniu domeny)

Quick tunnel nadaje się do testów, nie do linku w CV. Gdy podepniesz domenę pod Cloudflare:

```bash
cloudflared tunnel login && cloudflared tunnel create portfolio
```

```bash
cloudflared tunnel route dns portfolio portfolio.twojadomena.pl
```

Skopiuj `deploy/cloudflared-config.yml` do `/etc/cloudflared/config.yml`, wstaw ID tunelu
i swój hostname, a w `/etc/systemd/system/cloudflared.service` podmień `ExecStart` na:

```bash
ExecStart=/usr/local/bin/cloudflared --no-autoupdate --config /etc/cloudflared/config.yml tunnel run
```

Na koniec zapisz stały adres i przebuduj raz:

```bash
echo https://portfolio.twojadomena.pl > /etc/portfolio-site-url && systemctl daemon-reload && systemctl restart cloudflared && portfolio-update
```

Od tej pory adres nie zmienia się już nigdy.
