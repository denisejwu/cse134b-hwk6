export default function (eleventyConfig){
    eleventyConfig.addPassthroughCopy("*.css");
    eleventyConfig.addPassthroughCopy("theme.js");
    eleventyConfig.addPassthroughCopy("form.js");
    eleventyConfig.addPassthroughCopy("images");
    eleventyConfig.addPassthroughCopy("repo-panel.js");
    eleventyConfig.addPassthroughCopy("explore.js");
}