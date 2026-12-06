<?php
/**
 * Cleans the HTML of a post body before it is saved. Only plain article markup is kept, so a
 * pasted page or a stolen session cannot put scripts on the public blog.
 */
declare(strict_types=1);

/** Tags that are kept, with the attributes each may keep. */
const HTML_ALLOWED = [
    'p' => ['style'], 'br' => [], 'hr' => [],
    'h2' => ['style'], 'h3' => ['style'], 'h4' => ['style'],
    'strong' => [], 'b' => [], 'em' => [], 'i' => [], 'u' => [], 's' => [], 'sub' => [], 'sup' => [],
    'mark' => ['style', 'data-color'], 'span' => ['style'],
    'ul' => ['data-type'], 'ol' => ['start'], 'li' => ['data-type', 'data-checked'],
    'blockquote' => [], 'code' => [], 'pre' => [],
    'a' => ['href', 'title'],
    'img' => ['src', 'alt', 'width', 'height'],
    'figure' => [], 'figcaption' => [],
    'table' => [], 'thead' => [], 'tbody' => [], 'tr' => [], 'th' => ['colspan', 'rowspan', 'scope'], 'td' => ['colspan', 'rowspan'],
];

/**
 * The only inline styles kept (the editor's alignment, text colour and highlight), per tag.
 * Anything else in a style attribute is dropped.
 */
const STYLE_ALLOWED = [
    'p' => ['text-align'], 'h2' => ['text-align'], 'h3' => ['text-align'], 'h4' => ['text-align'],
    'span' => ['color'], 'mark' => ['background-color', 'color'],
];

/** Headings the post may not use: the page title is the H1, and the editor offers H2 to H4. */
/** A picture path on this site (same rule as the cover URL). */
const HTML_PICTURE_RE = '#^/[A-Za-z0-9][A-Za-z0-9/_.-]*\.(jpe?g|png|webp|gif|avif)$#i';

const HTML_RENAME = ['h1' => 'h2', 'h5' => 'h4', 'h6' => 'h4'];

/** Removed together with everything inside them. */
const HTML_DROP = [
    'script', 'style', 'iframe', 'frame', 'frameset', 'object', 'embed', 'applet', 'form', 'input', 'button',
    'select', 'textarea', 'option', 'noscript', 'template', 'svg', 'math', 'link', 'meta', 'base', 'head', 'title',
];

function clean_html(string $html): string
{
    if (trim($html) === '') {
        return '';
    }
    $doc = new DOMDocument('1.0', 'UTF-8');
    $prev = libxml_use_internal_errors(true);
    $doc->loadHTML('<?xml encoding="UTF-8"><!DOCTYPE html><html><body><div id="sx-root">' . $html . '</div></body></html>', LIBXML_NONET);
    libxml_clear_errors();
    libxml_use_internal_errors($prev);

    $root = (new DOMXPath($doc))->query('//div[@id="sx-root"]')->item(0);
    if (!$root instanceof DOMElement) {
        return '';
    }
    clean_children($root);

    $out = '';
    foreach ($root->childNodes as $child) {
        $out .= $doc->saveHTML($child);
    }
    // Drop empty paragraphs and headings left by the editor.
    $out = (string)preg_replace('#<(p|h[2-4])( style="[^"]*")?>(\s|&nbsp;|<br>)*</\1>#u', '', $out);
    return trim($out);
}

function clean_children(DOMNode $parent): void
{
    foreach (iterator_to_array($parent->childNodes) as $node) {
        if ($node instanceof DOMComment || $node instanceof DOMProcessingInstruction || $node instanceof DOMCdataSection) {
            $parent->removeChild($node);
            continue;
        }
        if (!$node instanceof DOMElement) {
            continue; // text
        }
        $tag = strtolower($node->nodeName);
        if (isset(HTML_RENAME[$tag])) {
            $node = rename_element($node, HTML_RENAME[$tag]);
            $tag = HTML_RENAME[$tag];
        }
        if (in_array($tag, HTML_DROP, true)) {
            $parent->removeChild($node);
            continue;
        }
        clean_children($node);
        if (!array_key_exists($tag, HTML_ALLOWED)) {
            // Unknown wrapper (div, span, font ...): keep its contents, lose the tag.
            if ($tag === 'div' || $tag === 'section' || $tag === 'article') {
                // A space keeps the words of two blocks from sticking together.
                $parent->insertBefore($node->ownerDocument->createTextNode(' '), $node);
            }
            while ($node->firstChild) {
                $parent->insertBefore($node->firstChild, $node);
            }
            $parent->removeChild($node);
            continue;
        }
        clean_attributes($node, HTML_ALLOWED[$tag]);
        if ($tag === 'img' && !$node->hasAttribute('src')) {
            $parent->removeChild($node);
        } elseif ($tag === 'span' && !$node->hasAttributes()) {
            // A span without a colour is only a wrapper.
            while ($node->firstChild) {
                $parent->insertBefore($node->firstChild, $node);
            }
            $parent->removeChild($node);
        }
    }
}

function clean_attributes(DOMElement $el, array $allowed): void
{
    foreach (iterator_to_array($el->attributes) as $attr) {
        $name = strtolower($attr->nodeName);
        $value = trim($attr->nodeValue ?? '');
        $keep = in_array($name, $allowed, true);
        if ($keep && $name === 'href') {
            $keep = safe_url($value, false);
        }
        if ($keep && $name === 'src') {
            $src = local_picture($value);
            $keep = $src !== null;
            if ($keep && $src !== $value) {
                $el->setAttribute('src', $src);
            }
        }
        if ($keep && in_array($name, ['width', 'height', 'colspan', 'rowspan', 'start'], true)) {
            $keep = ctype_digit($value) && (int)$value > 0 && (int)$value <= 4000;
        }
        if ($keep && $name === 'style') {
            $value = clean_style(strtolower($el->nodeName), $value);
            $keep = $value !== '';
            if ($keep) {
                $el->setAttribute('style', $value);
            }
        }
        if ($keep && $name === 'data-color') {
            $keep = safe_color($value);
        }
        if ($keep && $name === 'data-type') {
            $keep = in_array($value, ['taskList', 'taskItem'], true);
        }
        if ($keep && $name === 'data-checked') {
            $keep = in_array($value, ['true', 'false'], true);
        }
        if (!$keep) {
            // removeAttributeNode, not removeAttribute: names like xmlns:onclick are not found by name.
            $el->removeAttributeNode($attr);
        }
    }
    if (strtolower($el->nodeName) === 'a' && $el->hasAttribute('href') && preg_match('#^https?://#i', $el->getAttribute('href'))) {
        $el->setAttribute('rel', 'noopener');
    }
    if (strtolower($el->nodeName) === 'img') {
        $el->setAttribute('loading', 'lazy');
        if (!$el->hasAttribute('alt')) {
            $el->setAttribute('alt', '');
        }
    }
}

/** Keeps only the allowed properties of a style attribute, with plain values. Returns '' if none are left. */
function clean_style(string $tag, string $style): string
{
    $allowed = STYLE_ALLOWED[$tag] ?? [];
    $keep = [];
    foreach (explode(';', $style) as $rule) {
        if (!str_contains($rule, ':')) {
            continue;
        }
        [$prop, $value] = array_map('trim', explode(':', $rule, 2));
        $prop = strtolower($prop);
        $value = strtolower($value);
        if (!in_array($prop, $allowed, true) || isset($keep[$prop])) {
            continue;
        }
        $ok = $prop === 'text-align'
            ? in_array($value, ['left', 'center', 'right', 'justify'], true)
            : ($value === 'inherit' || safe_color($value));
        if ($ok) {
            $keep[$prop] = "$prop: $value";
        }
    }
    return implode('; ', $keep);
}

/** #rgb, #rrggbb, #rrggbbaa, rgb() or rgba() with numbers only. */
function safe_color(string $value): bool
{
    return (bool)preg_match('/^(#[0-9a-f]{3,8}|rgba?\(\s*[\d.]+%?\s*,\s*[\d.]+%?\s*,\s*[\d.]+%?\s*(,\s*[\d.]+%?\s*)?\))$/i', trim($value));
}

/** Gives an element another tag name, keeping its attributes and contents. */
function rename_element(DOMElement $node, string $tag): DOMElement
{
    $new = $node->ownerDocument->createElement($tag);
    foreach (iterator_to_array($node->attributes) as $attr) {
        $new->setAttribute($attr->nodeName, $attr->nodeValue ?? '');
    }
    while ($node->firstChild) {
        $new->appendChild($node->firstChild);
    }
    $node->parentNode->replaceChild($new, $node);
    return $new;
}

/** Links: http(s), mailto, tel, site paths and #anchors. */
function safe_url(string $url, bool $image = false): bool
{
    if ($image) {
        return local_picture($url) !== null;
    }
    if ($url === '' || preg_match('/[\x00-\x1f\s]/', $url)) {
        return false;
    }
    if (str_starts_with($url, '//')) {
        return false;
    }
    if (str_starts_with($url, '/') || str_starts_with($url, '#')) {
        return true;
    }
    $scheme = strtolower((string)parse_url($url, PHP_URL_SCHEME));
    return in_array($scheme, ['http', 'https', 'mailto', 'tel'], true);
}

/**
 * Pictures in a post must be on this website (uploaded through the editor): the site path, e.g.
 * /uploads/blog/2026/12/board.webp, or null. A full address of this site becomes its path. Pictures from
 * other websites are refused, so a pasted article cannot put trackers or hotlinked pictures on the blog.
 */
function local_picture(string $url): ?string
{
    $url = trim($url);
    $site = function_exists('config') ? (string)config('site_url', 'https://schemaxsolutions.com') : 'https://schemaxsolutions.com';
    $host = strtolower((string)parse_url($site, PHP_URL_HOST));
    if ($host !== '' && preg_match('#^https?://(?:www\.)?([^/]+)(/.*)$#i', $url, $m) && strtolower($m[1]) === preg_replace('/^www\./', '', $host)) {
        $url = $m[2];
    }
    return (!str_contains($url, '..') && preg_match(HTML_PICTURE_RE, $url)) ? $url : null;
}

/** Plain text of a body, for word counts and checks. */
function html_text(string $html): string
{
    return trim((string)preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags(str_replace('<', ' <', $html)), ENT_QUOTES | ENT_HTML5, 'UTF-8')));
}
