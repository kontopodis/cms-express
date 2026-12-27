module.exports = {
  apps : [{
    script: 'index.js',
  }],
   
  // Deployment Configuration
    deploy : {
    production : {
       "user" : "ubuntu",
       "host" : ["192.168.0.34"],
       "ref"  : "origin/main",
       "repo" : "git@github.com:kontopodis/cms-express.git",
       "path" : "/home/manos/Develop/server/cms-express",
       "post-deploy" : "npm install"
    }
  }
};