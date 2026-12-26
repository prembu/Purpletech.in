<?php
declare(strict_types=1);

function header_text(string $text): string
{
    return '=?UTF-8?B?' . base64_encode(trim(preg_replace('/[\r\n]+/', ' ', $text))) . '?=';
}

/** Sends one plain text email, by SMTP when it is set up and by the server's own mail() otherwise. */
function send_mail(array $config, string $subject, string $body, string $replyTo): bool
{
    $headers = [
        'From' => 'PurpleTech website <' . $config['from'] . '>',
        'MIME-Version' => '1.0',
        'Content-Type' => 'text/plain; charset=UTF-8',
        'Content-Transfer-Encoding' => 'base64',
    ];
    if ($replyTo !== '') {
        $headers['Reply-To'] = $replyTo;
    }
    $encoded = chunk_split(base64_encode($body));
    if (!$config['smtp']) {
        return @mail($config['to'], header_text($subject), $encoded, $headers, '-f' . $config['from']);
    }
    try {
        smtp_send($config, header_text($subject), $encoded, $headers);
        return true;
    } catch (RuntimeException $e) {
        error_log('PurpleTech enquiry email: ' . $e->getMessage());
        return false;
    }
}

function smtp_send(array $config, string $subject, string $encoded, array $headers): void
{
    $smtp = $config['smtp'];
    $socket = @stream_socket_client($smtp['host'] . ':' . $smtp['port'], $code, $error, 10);
    if (!$socket) {
        throw new RuntimeException("could not connect: $error");
    }
    stream_set_timeout($socket, 10);
    $say = function (?string $line, int $expected) use ($socket): void {
        if ($line !== null) {
            fwrite($socket, $line . "\r\n");
        }
        // A reply can run over several lines; the last one has a space after its code.
        do {
            $reply = fgets($socket, 1024);
        } while ($reply !== false && ($reply[3] ?? ' ') === '-');
        if ($reply === false || (int) $reply !== $expected) {
            throw new RuntimeException('server answered: ' . trim((string) $reply));
        }
    };
    try {
        $say(null, 220);
        $say('EHLO ' . substr(strrchr($config['from'], '@'), 1), 250);
        if (!empty($smtp['user'])) {
            $say('AUTH LOGIN', 334);
            $say(base64_encode($smtp['user']), 334);
            $say(base64_encode($smtp['password']), 235);
        }
        $say("MAIL FROM:<{$config['from']}>", 250);
        $say("RCPT TO:<{$config['to']}>", 250);
        $say('DATA', 354);
        $lines = ['To: ' . $config['to'], 'Subject: ' . $subject, 'Date: ' . date('r'), 'Message-ID: <' . bin2hex(random_bytes(12)) . strrchr($config['from'], '@') . '>'];
        foreach ($headers as $name => $value) {
            $lines[] = "$name: $value";
        }
        $say(implode("\r\n", $lines) . "\r\n\r\n" . $encoded . '.', 250);
        fwrite($socket, "QUIT\r\n");
    } finally {
        fclose($socket);
    }
}
