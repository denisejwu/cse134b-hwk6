export default function (eleventyConfig){
    eleventyConfig.addPassthroughCopy("*.css");
    eleventyConfig.addPassthroughCopy("theme.js");
    eleventyConfig.addPassthroughCopy("project-panel.js");
    eleventyConfig.addPassthroughCopy("form.js");
    eleventyConfig.addPassthroughCopy("images");
}