<?php
declare(strict_types=1);

require_once dirname(__DIR__) . DIRECTORY_SEPARATOR . 'include' . DIRECTORY_SEPARATOR . 'json_helpers.php';

$faqs = [
    ['q' => 'Care este vârsta minimă pentru închiriere?', 'a' => 'Vârsta minimă este de 21 ani cu permis auto obținut cu cel puțin 2 ani în urmă. Pentru mașinile premium (BMW, Mercedes), vârsta minimă este 25 ani.'],
    ['q' => 'Pot circula în afara Moldovei?', 'a' => 'Da, cu acordul nostru prealabil și achitarea unui supplement de 100 lei/zi. Disponibil pentru România, Ucraina și Bulgaria. Contactați-ne pentru detalii.'],
    ['q' => 'Ce se întâmplă dacă mașina are o defecțiune?', 'a' => 'Suntem disponibili 24/7. Trimitem imediat asistență rutieră sau vehicul de înlocuire. Toate mașinile sunt acoperite de asigurare completă CASCO.'],
    ['q' => 'Se acceptă carduri bancare?', 'a' => 'Da, acceptăm Visa, Mastercard și American Express. Avansul poate fi achitat și în numerar la biroul nostru.'],
    ['q' => 'Pot returna mașina mai devreme?', 'a' => 'Da, suma se calculează proporțional cu zilele efectiv folosite, minus o taxă de anulare de 10% din suma totală.'],
    ['q' => 'Este combustibilul inclus în preț?', 'a' => 'Nu, combustibilul este pe cheltuiala clientului. Mașina se predă cu rezervorul plin și trebuie returnată la fel.'],
];

json_response(200, ['ok' => true, 'faqs' => $faqs]);
