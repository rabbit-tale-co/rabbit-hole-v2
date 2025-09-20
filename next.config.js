/** @type {import('next').NextConfig} */
const nextConfig = {
	images: {
		remotePatterns: [
			{
				protocol: "https",
				hostname: "picsum.photos",
				port: "",
				pathname: "/**",
			},
			{
				protocol: "https",
				hostname: "images.pexels.com",
				port: "",
				pathname: "/**",
			},
			{
				protocol: "https",
				hostname: "hel1.your-objectstorage.com",
				port: "",
				pathname: "/**",
			},
			// Add your S3/CDN domains here
			{
				protocol: "https",
				hostname: "*.bunnycdn.com",
				port: "",
				pathname: "/**",
			},
		],
	},
};

module.exports = nextConfig;
