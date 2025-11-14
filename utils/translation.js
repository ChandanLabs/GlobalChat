const { exec } = require('child_process');
const util = require('util');

// Promisify the exec function to use it with async/await
const execPromise = util.promisify(exec);

/**
 * Sanitizes text to be safely used in a shell command.
 * This is a crucial security measure to prevent command injection.
 * @param {string} text The text to sanitize.
 * @returns {string} The sanitized text.
 */
const sanitizeText = (text) => {
  // For Windows, escape special characters.
  // This is a basic sanitizer; a more robust library might be needed for production apps
  // outside a controlled hackathon environment.
  return `"${text.replace(/"/g, '""')}"`;
};

/**
 * Translates a text string from a source language to a target language using the Lingo CLI.
 * @param {string} text The text to translate.
 * @param {string} fromLang The source language code (e.g., 'en').
 * @param {string} toLang The target language code (e.g., 'fr').
 * @returns {Promise<string>} The translated text.
 */
const translateMessage = async (text, fromLang, toLang) => {
  // If it's the same language, no need to translate.
  if (fromLang === toLang) {
    return text;
  }

  const sanitizedText = sanitizeText(text);
  
  // IMPORTANT: Assumes 'lingo' is in the system's PATH or you are using npx.
  // For a hackathon, using npx is a reliable choice.
  // Change working directory to the project root where lingoconfig.json is located
  const command = `cd /d "c:\\Users\\chandan2005\\Desktop\\node js Udemy\\nodejs-piyush\\Project\\03\\globalchat" && npx lingo-cli translate --text ${sanitizedText} --from ${fromLang} --to ${toLang}`;

  try {
    console.log(`Executing translation: [${command}]`);
    const { stdout, stderr } = await execPromise(command);

    if (stderr) {
      // Lingo CLI might print warnings to stderr that aren't fatal.
      console.warn(`Lingo CLI stderr: ${stderr}`);
    }

    // The actual translated text is the last line of the stdout.
    const translatedText = stdout.trim().split('\n').pop();
    
    if (!translatedText) {
        throw new Error('Translation resulted in empty string.');
    }

    return translatedText;
  } catch (error) {
    console.error(`❌ Lingo CLI Error: Failed to translate from ${fromLang} to ${toLang}.`);
    console.error(`Error details: ${error.message}`);
    // Fallback: In case of any error, return the original text.
    // This ensures the chat remains functional even if translation fails.
    return text;
  }
};

module.exports = {
  translateMessage,
};
