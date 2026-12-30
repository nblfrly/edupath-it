<?php

declare(strict_types=1);

require_once __DIR__ . '/../backend/modules/reviews.php';

function fail(int $status, string $code, string $message): never
{
    throw new RuntimeException($code, $status);
}

function expectFailure(array $answer, int $status): void
{
    try {
        parseFeedback($answer, 'gemini');
    } catch (RuntimeException $e) {
        if ($e->getCode() === $status) {
            return;
        }
        throw $e;
    }
    throw new RuntimeException('Invalid response accepted');
}

$answer = [
    'document_valid' => true,
    'summary' => 'Profil jelas.',
    'fitAnalysis' => 'Proyek sesuai jalur.',
    'structure' => ['score' => 80, 'reason' => 'Urutan jelas.'],
    'fit' => ['score' => 60, 'reason' => 'Ada proyek web.'],
    'skills' => ['score' => 100, 'reason' => 'Semua proyek disertai bukti.'],
    'language' => ['score' => 40, 'reason' => 'Ada salah ketik.'],
    'strengths' => ['Ada portofolio.'],
    'improvements' => ['Perbaiki ejaan.'],
    'suggestions' => [
        ['section' => 'Profil', 'priority' => 'low', 'text' => 'Ringkas profil.'],
        ['section' => 'Proyek', 'priority' => 'high', 'text' => 'Periksa ejaan.'],
    ],
];

$result = parseFeedback($answer, 'gemini');
if ($result['total'] !== 73 || $result['suggestions'][0]['priority'] !== 'high') {
    throw new RuntimeException('Unexpected score or priority');
}

expectFailure(['document_valid' => false], 422);
expectFailure([], 502);
expectFailure(['language' => ['score' => 101, 'reason' => 'Test']] + $answer, 502);
expectFailure(['fit' => ['score' => 60]] + $answer, 502);
expectFailure(['suggestions' => []] + $answer, 502);
expectFailure(['strengths' => [' ']] + $answer, 502);

if (parseFeedback($answer, 'groq')['method'] !== 'groq') {
    throw new RuntimeException('Unexpected provider');
}
echo "Review tests passed\n";
