document.addEventListener('DOMContentLoaded', () => {

    // 1. Reveal on Scroll Animation
    const revealElements = document.querySelectorAll('.reveal-on-scroll');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // 2. Pillar Cards Hover Radial Glow Effect
    const cards = document.querySelectorAll('.pillar-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--x', `${x}px`);
            card.style.setProperty('--y', `${y}px`);
        });
    });

    // 3. Interactive Terminal Logic
    const terminalInput = document.getElementById('terminalInput');
    const terminalOutput = document.getElementById('terminalOutput');
    const terminalBody = document.getElementById('terminalBody');
    const quickCmds = document.querySelectorAll('.cmd-chip');

    // List of Commands
    const commands = {
        help: `
Available commands:
  <span class="text-info">skills</span>             Show visual IT capability map.
  <span class="text-info">security</span>           Run local vulnerability diagnostic scan.
  <span class="text-info">cloud</span>              Verify cloud network and provision plan.
  <span class="text-info">clear</span>              Clear terminal logs.
        `,
        skills: `
<span class="text-success">System Administration & Infrastructure</span>
[██████████████████░░░] 85%  - Linux (RHEL, Debian) / Virtualization (Docker)
<span class="text-success">Information Security</span>
[████████████████░░░░░] 75%  - Firewalls (pfSense) / Vuln Assessment (Nmap)
<span class="text-success">Cloud (AWS & Azure)</span>
[██████████████░░░░░░░] 70%  - Infrastructure as Code (Terraform, VPC, EC2)
        `,
        security: `
<span class="text-warning">[!] Initializing vulnerability diagnostics scan...</span>
Scanning target host: localhost (127.0.0.1)
Host is UP.
Port 22/tcp  <span class="text-success">OPEN</span>   SSH (OpenSSH 8.9p1)
Port 80/tcp  <span class="text-success">OPEN</span>   HTTP (Nginx 1.18.0)
Port 443/tcp <span class="text-success">OPEN</span>   HTTPS (SSL/TLS cert active)
[+] Firewall: pfSense active and blocking unsolicited ingress packets.
[+] Security Posture: <span class="text-success">SECURE</span>. No critical vulnerabilities found.
        `,
        cloud: `
<span class="text-info">[$] terraform plan --out=tfplan</span>
Retrieving AWS credentials... Done.
Refreshing Terraform state in AWS (us-east-1)...
  + resource "aws_vpc" "production_vpc" {
      cidr_block           = "10.0.0.0/16"
      enable_dns_hostnames = true
    }
  + resource "aws_security_group" "web_sg" {
      description = "Allow TLS inbound traffic"
    }
Plan: 2 to add, 0 to change, 0 to destroy.
<span class="text-success">[✓] Cloud configuration matches target infrastructure.</span>
        `
    };

    // Sanitize user input to prevent XSS injection
    function sanitize(str) {
        const tmp = document.createElement('span');
        tmp.textContent = str;
        return tmp.innerHTML;
    }

    function executeCommand(cmdText) {
        const cleanedCmd = cmdText.trim().toLowerCase();
        
        // Add echo command in terminal output (input sanitized against XSS)
        const echoLine = document.createElement('div');
        echoLine.className = 'terminal-line';
        echoLine.innerHTML = `<span class="terminal-prompt">guest@kp-shell:~$</span> ${sanitize(cmdText)}`;
        terminalOutput.appendChild(echoLine);

        if (cleanedCmd === '') {
            // Do nothing on empty
        } else if (cleanedCmd === 'clear') {
            terminalOutput.innerHTML = '';
        } else if (commands[cleanedCmd]) {
            const resLine = document.createElement('div');
            resLine.className = 'terminal-line';
            resLine.innerHTML = commands[cleanedCmd];
            terminalOutput.appendChild(resLine);
        } else {
            const errLine = document.createElement('div');
            errLine.className = 'terminal-line text-warning';
            errLine.innerHTML = `Command "${sanitize(cmdText)}" not found. Type "help" for a list of commands.`;
            terminalOutput.appendChild(errLine);
        }

        // Scroll terminal to bottom
        terminalBody.scrollTop = terminalBody.scrollHeight;
    }

    // Input event
    terminalInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const cmd = terminalInput.value;
            executeCommand(cmd);
            terminalInput.value = '';
        }
    });

    // Quick command chip buttons click
    quickCmds.forEach(chip => {
        chip.addEventListener('click', () => {
            const cmd = chip.getAttribute('data-cmd');
            executeCommand(cmd);
        });
    });

    // Auto-focus terminal input on body click if within terminal container
    document.querySelector('.terminal-wrapper').addEventListener('click', () => {
        terminalInput.focus();
    });

});
