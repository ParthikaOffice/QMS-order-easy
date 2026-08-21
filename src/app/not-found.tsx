

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 px-4">
      <div className="w-full max-w-md space-y-8 text-center">
        {/* 404 SVG Animation */}
        <div className="relative h-48 mx-auto">
          <div className="absolute inset-0 flex items-center justify-center">
            <svg className="w-full h-full" viewBox="0 0 400 200">
              <text
                x="50%"
                y="50%"
                dy=".35em"
                textAnchor="middle"
                className="text-9xl font-extrabold"
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="6"
              >
                404
              </text>
              <text x="50%" y="50%" dy=".35em" textAnchor="middle" className="text-9xl font-extrabold" fill="#94a3b8">
                404
              </text>
            </svg>
          </div>
          <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-slate-100 shadow-md animate-bounce flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-10 w-10 text-slate-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
        </div>

        <h1 className="text-3xl font-bold text-slate-800 mt-8">Page Not Found</h1>

        <p className="text-slate-600 mt-4 max-w-sm mx-auto">
          Oops! The page you&apos;re looking for seems to have wandered off into the digital wilderness.
        </p>

        <div className="mt-8 bg-white p-6 rounded-xl shadow-lg border border-slate-200">
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-sm text-slate-700">
              <span className="flex h-6 w-6 rounded-full bg-purple-100 items-center justify-center">
                <span className="text-purple-700 text-xs">1</span>
              </span>
              <span>Check the URL for typos</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-slate-700">
              <span className="flex h-6 w-6 rounded-full bg-purple-100 items-center justify-center">
                <span className="text-purple-700 text-xs">2</span>
              </span>
              <span>The page might have been moved or deleted</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-slate-700">
              <span className="flex h-6 w-6 rounded-full bg-purple-100 items-center justify-center">
                <span className="text-purple-700 text-xs">3</span>
              </span>
              <span>Try searching for what you need</span>
            </div>
          </div>

          {/* <div className="mt-6 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <Input type="text" placeholder="Search for content..." className="pl-10" />
          </div> */}
        </div>

        {/* <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild className="bg-purple-600 hover:bg-purple-700">
            <Link href="/">Return Home</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/contact">Contact Support</Link>
          </Button>
        </div> */}
      </div>

      {/* Decorative elements */}
      <div
        className="absolute top-1/4 left-1/4 w-4 h-4 bg-purple-400 rounded-full opacity-20 animate-pulse"
        style={{ animationDelay: "0.5s" }}
      ></div>
      <div
        className="absolute top-1/3 right-1/4 w-6 h-6 bg-purple-400 rounded-full opacity-20 animate-pulse"
        style={{ animationDelay: "1.5s" }}
      ></div>
      <div
        className="absolute bottom-1/4 left-1/3 w-5 h-5 bg-purple-400 rounded-full opacity-20 animate-pulse"
        style={{ animationDelay: "1s" }}
      ></div>
      <div
        className="absolute bottom-1/3 right-1/3 w-3 h-3 bg-purple-400 rounded-full opacity-20 animate-pulse"
        style={{ animationDelay: "2s" }}
      ></div>
    </div>
  )
}
