<?php
// Where enquiries from the "Book a demo" form go.
//
// Do not put passwords here. To change a value on the server, create a file called
// purpletech-config.php one level above public_html that returns only the values you
// want to change. It is not reachable from the web and new uploads do not overwrite it:
//
//   <?php return ['to' => 'sales@example.com'];
//
return [
    // Address that receives every enquiry.
    'to' => 'hello@purpletech.in',
    // Sender address. It must belong to a domain hosted with this site.
    'from' => 'website@purpletech.in',
    // Folder for the saved copy of every enquiry (enquiries.csv, opens in Excel).
    'folder' => dirname(__DIR__, 2) . '/purpletech-enquiries',
    // Enquiries one visitor can send in an hour.
    'per_hour' => 8,
    // Optional: send through a real mailbox, which is less likely to land in spam.
    // For Hostinger: ['host' => 'ssl://smtp.hostinger.com', 'port' => 465, 'user' => 'website@purpletech.in', 'password' => '...']
    'smtp' => null,
];
